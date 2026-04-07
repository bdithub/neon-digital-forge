const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const supabaseUrl = Deno.env.get('SUPABASE_URL')!
const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!

async function getPaddleConfig(supabase: any) {
  const { data } = await supabase
    .from('merchant_config')
    .select('*')
    .eq('provider', 'paddle')
    .maybeSingle()
  return data
}

async function getOrCreateProduct(config: any, supabase: any) {
  // If product ID already cached in password field, reuse it
  if (config.password) {
    return config.password
  }

  const baseUrl = config.is_live
    ? 'https://api.paddle.com'
    : 'https://sandbox-api.paddle.com'

  // Create a generic product via Paddle API
  const res = await fetch(`${baseUrl}/products`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${config.app_secret}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      name: 'Invoice Payment',
      tax_category: 'standard',
    }),
  })

  const data = await res.json()
  if (!res.ok) {
    console.error('Paddle create product error:', JSON.stringify(data))
    throw new Error(data.error?.detail || 'Failed to create Paddle product')
  }

  const productId = data.data?.id
  console.log('Auto-created Paddle product:', productId)

  // Cache the product ID in merchant_config.password
  await supabase
    .from('merchant_config')
    .update({ password: productId })
    .eq('id', config.id)

  return productId
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const supabase = createClient(supabaseUrl, serviceKey)
    const body = await req.json()
    const { action } = body

    // STATUS CHECK
    if (action === 'status') {
      const config = await getPaddleConfig(supabase)
      return new Response(JSON.stringify({
        enabled: config?.is_enabled || false,
        configured: !!(config?.app_key && config?.app_secret),
      }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
    }

    // CREATE CHECKOUT
    if (action === 'create') {
      const { invoice_id, amount, callback_url, user_id, customer_email } = body
      if (!invoice_id || !amount) {
        return new Response(JSON.stringify({ error: 'Missing invoice_id or amount' }), {
          status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        })
      }

      const config = await getPaddleConfig(supabase)
      if (!config?.is_enabled || !config.app_secret) {
        return new Response(JSON.stringify({ error: 'Paddle not configured' }), {
          status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        })
      }

      // Auto-create or get cached product ID
      const productId = await getOrCreateProduct(config, supabase)

      const baseUrl = config.is_live
        ? 'https://api.paddle.com'
        : 'https://sandbox-api.paddle.com'

      console.log(`Paddle env: ${config.is_live ? 'LIVE' : 'SANDBOX'}, baseUrl: ${baseUrl}, productId: ${productId}`)

      const txnBody: any = {
        items: [{
          price: {
            description: `Invoice Payment - ${invoice_id}`,
            product_id: productId,
            unit_price: {
              amount: String(Math.round(amount * 100)),
              currency_code: 'USD',
            },
          },
          quantity: 1,
        }],
        custom_data: { invoice_id, user_id: user_id || null },
      }

      if (customer_email) {
        txnBody.customer = { email: customer_email }
      }

      if (callback_url) {
        txnBody.checkout = { url: callback_url }
      }

      const paddleRes = await fetch(`${baseUrl}/transactions`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${config.app_secret}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(txnBody),
      })

      const paddleData = await paddleRes.json()

      if (!paddleRes.ok) {
        console.error('Paddle error:', JSON.stringify(paddleData))
        return new Response(JSON.stringify({ error: paddleData.error?.detail || 'Paddle API error' }), {
          status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        })
      }

      const txnId = paddleData.data?.id
      const checkoutUrl = paddleData.data?.checkout?.url

      await supabase.from('bkash_payment_sessions').insert({
        payment_id: txnId,
        invoice_id,
        amount,
        user_id: user_id || null,
        status: 'pending',
      })

      return new Response(JSON.stringify({
        transaction_id: txnId,
        checkout_url: checkoutUrl,
      }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
    }

    // WEBHOOK
    if (action === 'webhook') {
      const { event_type, data: eventData } = body

      if (event_type === 'transaction.completed') {
        const customData = eventData?.custom_data
        const invoiceId = customData?.invoice_id
        const txnId = eventData?.id
        const amountStr = eventData?.details?.totals?.total
        const amount = amountStr ? Number(amountStr) / 100 : 0

        if (!invoiceId) {
          return new Response(JSON.stringify({ error: 'No invoice_id in custom_data' }), {
            status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          })
        }

        await supabase.from('bkash_payment_sessions')
          .update({ status: 'completed' })
          .eq('payment_id', txnId)

        await supabase.from('invoice_payments').insert({
          invoice_id: invoiceId,
          amount,
          payment_method: 'Paddle',
          payment_number: txnId,
          status: 'verified',
        })

        return new Response(JSON.stringify({ success: true }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        })
      }

      return new Response(JSON.stringify({ received: true }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    return new Response(JSON.stringify({ error: 'Invalid action' }), {
      status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  } catch (err) {
    console.error('Paddle function error:', err)
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})
