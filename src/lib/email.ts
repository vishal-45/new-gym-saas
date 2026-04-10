import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

export async function sendTrainerInvitation(
  trainerEmail: string,
  trainerName: string,
  gymName: string,
  invitationToken: string
) {
  const invitationUrl = `${process.env.NEXT_PUBLIC_APP_URL}/invite/${invitationToken}`;

  // Log for development purposes (so you can click it even if email fails)
  console.log("----------------------------------------");
  console.log("📧 INVITE LINK SENT TO:", trainerEmail);
  console.log("🔗 CLICK HERE:", invitationUrl);
  console.log("----------------------------------------");

  try {
    const { data, error } = await resend.emails.send({
      from: process.env.RESEND_FROM_EMAIL || 'onboarding@resend.dev',
      to: [trainerEmail],
      subject: `You've been invited to join ${gymName} as a Trainer`,
      html: `
        <!DOCTYPE html>
        <html>
          <head>
            <style>
              body {
                font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
                line-height: 1.6;
                color: #333;
                max-width: 600px;
                margin: 0 auto;
                padding: 20px;
              }
              .header {
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                color: white;
                padding: 30px;
                border-radius: 10px 10px 0 0;
                text-align: center;
              }
              .content {
                background: #f8f9fa;
                padding: 30px;
                border-radius: 0 0 10px 10px;
              }
              .button {
                display: inline-block;
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                color: white;
                padding: 14px 28px;
                text-decoration: none;
                border-radius: 8px;
                font-weight: 600;
                margin: 20px 0;
              }
              .footer {
                text-align: center;
                margin-top: 30px;
                color: #666;
                font-size: 14px;
              }
            </style>
          </head>
          <body>
            <div class="header">
              <h1>🎉 Welcome to ${gymName}!</h1>
            </div>
            <div class="content">
              <p>Hi ${trainerName},</p>
              
              <p>You've been invited to join <strong>${gymName}</strong> as a <strong>Trainer</strong>!</p>
              
              <p>Click the button below to accept your invitation and set up your account:</p>
              
              <div style="text-align: center;">
                <a href="${invitationUrl}" class="button">Accept Invitation</a>
              </div>
              
              <p style="margin-top: 30px;">Or copy and paste this link into your browser:</p>
              <p style="background: white; padding: 12px; border-radius: 6px; word-break: break-all; font-size: 14px;">
                ${invitationUrl}
              </p>
              
              <p style="margin-top: 30px; color: #666; font-size: 14px;">
                This invitation link will expire in 7 days. If you didn't expect this invitation, you can safely ignore this email.
              </p>
            </div>
            <div class="footer">
              <p>Powered by GymFlow</p>
            </div>
          </body>
        </html>
      `,
    });

    if (error) {
      console.error('Error sending invitation email:', error);
      return { success: false, error };
    }

    return { success: true, data };
  } catch (error) {
    console.error('Error sending invitation email:', error);
    return { success: false, error };
  }
}
