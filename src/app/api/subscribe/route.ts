import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST(request: Request) {
  try {
    const { email } = await request.json();
    
    if (!email) {
      return Response.json({ error: 'Email required' }, { status: 400 });
    }

    await resend.emails.send({
      from: 'Castnote <hello@castnote.ai>',
      to: email,
      subject: 'Welcome to Castnote — Your early access is ready',
      html: `
        <h1>Welcome to Castnote!</h1>
        <p>You're on the early access list. Here's what happens next:</p>
        <ol>
          <li>Visit <a href="https://podcast-repurposer-brown.vercel.app">your Castnote dashboard</a></li>
          <li>Upload your first podcast episode</li>
          <li>Get your Twitter thread in 60 seconds</li>
        </ol>
        <p>Your early access price: <strong>$19/month</strong> (locked in forever, goes to $29 after launch).</p>
        <p>Questions? Reply to this email.</p>
      `,
    });

    return Response.json({ success: true });
  } catch (error) {
    console.error('Resend error:', error);
    return Response.json({ error: 'Failed to send email' }, { status: 500 });
  }
}
