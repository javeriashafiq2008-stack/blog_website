import ReactDatePicker from "react-datepicker";
import { useForm, Controller } from "react-hook-form";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router";
import { Box, Typography, Button, TextField, Alert, Paper } from "@mui/material";
import { useState } from "react";
import { userLogin, userRegister } from "../Components/Features/authenticationSlice";

function ReuseableAuthenticationForm({
  fields = [{ name: "abc", type: "text", placeholder: "Backup Field" }],
  handler,
}) {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [serverError, setServerError] = useState("");

  const {
    handleSubmit,
    control,
    watch,
    formState: { errors, isSubmitting },
    setError,
  } = useForm();

  const password = watch("password");

  const onSubmit = async (data) => {
    setServerError("");
    try {
      if (handler === "register") {
        await dispatch(userRegister({ name: data.name, email: data.email, password: data.password, role: "user" })).unwrap();
        await dispatch(userLogin({ email: data.email, password: data.password })).unwrap();
        navigate("/");
      } else if (handler === "login") {
        await dispatch(userLogin({ email: data.email, password: data.password })).unwrap();
        navigate("/");
      }
    } catch (error) {
      if (handler === "login") {
        setError("email", { type: "manual", message: "User not registered or incorrect credentials" });
      }
      setServerError(error?.message || "Something went wrong");
    }
  };

  const isRegister = handler === "register";

  return (
    <Box sx={{ minHeight: "80vh", display: "flex", alignItems: "center", justifyContent: "center", px: 2, py: 6, bgcolor: "background.default" }}>
      <Paper
        elevation={0}
        sx={{
          width: "100%",
          maxWidth: 420,
          p: { xs: 3, sm: 4 },
          borderRadius: 3,
          border: "1px solid",
          borderColor: "divider",
        }}
      >
        <Typography variant="h5" sx={{ textAlign: "center", fontWeight: 700, mb: 0.5, letterSpacing: "-0.02em" }}>
          {isRegister ? "Create Account" : "Welcome Back"}
        </Typography>
        <Typography variant="body2" sx={{ textAlign: "center", color: "text.secondary", mb: 3 }}>
          {isRegister ? "Sign up to read and share stories" : "Sign in to continue your journey"}
        </Typography>

        {serverError && <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}>{serverError}</Alert>}

        <Box component="form" onSubmit={handleSubmit(onSubmit)} sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
          {fields.map((eachField) => (
            <Controller
              key={eachField.name}
              control={control}
              name={eachField.name}
              rules={{
                required: `${eachField.placeholder} is required`,
                ...(eachField.name === "password" && {
                  pattern: {
                    value: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/,
                    message: "Min 8 chars with uppercase, lowercase, number & special character",
                  },
                }),
                ...(eachField.name === "confirmPassword" && {
                  validate: (value) => value === password || "Passwords do not match",
                }),
              }}
              render={({ field: { onChange, onBlur, value } }) =>
                eachField.type === "date" ? (
                  <Box>
                    <Typography variant="body2" color="text.secondary" fontWeight={600} sx={{ mb: 0.5 }}>
                      {eachField.placeholder}
                    </Typography>
                    <ReactDatePicker onChange={onChange} onBlur={onBlur} selected={value} />
                    {errors[eachField.name] && (
                      <Typography sx={{ color: "error.main", fontSize: 12, mt: 0.5 }}>
                        {errors[eachField.name].message}
                      </Typography>
                    )}
                  </Box>
                ) : (
                  <TextField
                    fullWidth
                    label={eachField.placeholder}
                    type={eachField.type}
                    value={value || ""}
                    onChange={onChange}
                    onBlur={onBlur}
                    error={!!errors[eachField.name]}
                    helperText={errors[eachField.name]?.message}
                  />
                )
              }
            />
          ))}

          <Button type="submit" variant="contained" color="primary" fullWidth disabled={isSubmitting} sx={{ mt: 1, py: 1.5 }}>
            {isSubmitting ? "Please wait..." : isRegister ? "Create Account" : "Sign In"}
          </Button>
        </Box>

        <Typography variant="body2" sx={{ textAlign: "center", mt: 3, color: "text.secondary" }}>
          {isRegister ? "Already have an account? " : "Don't have an account? "}
          <Box
            component="span"
            onClick={() => navigate(isRegister ? "/login" : "/register")}
            sx={{ color: "text.primary", fontWeight: 700, cursor: "pointer", "&:hover": { textDecoration: "underline" } }}
          >
            {isRegister ? "Sign In" : "Sign Up"}
          </Box>
        </Typography>
      </Paper>
    </Box>
  );
}

export default ReuseableAuthenticationForm;
