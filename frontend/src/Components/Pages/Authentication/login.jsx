import React from 'react'
import ReuseableAuthenticationForm from '../../Reusableauthenticatedform'

function Login() {

  let inputFields=[
    {
      name:"email",
      type:"email",
      placeholder:"Enter Your Email"
    },

    {


      name:"password",
      type:"password",
      placeholder:"Enter Your Password"
    }
  ]

  return (
   <ReuseableAuthenticationForm fields={inputFields} handler={"login"}></ReuseableAuthenticationForm>
  )
}

export default Login