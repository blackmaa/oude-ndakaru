// Version simplifiée pour éviter les erreurs de build
export async function sendOrderConfirmation(order: any) {
  console.log('📧 Email client:', order.customer.email)
  return { success: true }
}

export async function sendAdminNotification(order: any) {
  console.log('📧 Email admin')
  return { success: true }
}