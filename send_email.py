from dotenv import load_dotenv
load_dotenv()   

import os
import resend

resend.api_key = os.environ["RESEND_API_KEY"]

r = resend.Emails.send({
  "from": "onboarding@resend.dev",
  "to": "franrodriguez2727@gmail.com",
  "subject": "Hello World",
  "html": "<p>Congrats on sending your <strong>first email</strong>!</p>"
})
