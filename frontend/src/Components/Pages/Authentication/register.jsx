import React from 'react'
import ReuseableAuthenticationForm from '../../Reusableauthenticatedform'

function Register() {


  const inputFields=[
    {
      name:"name",
      type:"text",
      placeholder:"Enter Your Name"

    },
    {
      name:"email",
      type:"email",
      placeholder:"Enter Your Email",

    },
    {
      name:"password",
      type:"password",
      placeholder:"Enter Your  Password"
    },
     {
      name:"confirmPassword",
      type:"password",
      placeholder:"Enter Your Confirm Password"
    }
  ]
  return (
    <>
    
    <ReuseableAuthenticationForm fields={inputFields} handler={"register"}></ReuseableAuthenticationForm>
    </>
  )
}

export default Register