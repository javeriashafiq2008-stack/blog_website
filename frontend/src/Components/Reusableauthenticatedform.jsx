import ReactDatePicker from "react-datepicker";
import { useForm, Controller } from "react-hook-form";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router";
import { Box, Typography, Button, TextField, Alert, Paper, Chip, ToggleButton, ToggleButtonGroup } from "@mui/material";
import { useState } from "react";
import EditNoteIcon from "@mui/icons-material/EditNote";
import MenuBookIcon from "@mui/icons-material/MenuBook";
import { userLogin, userRegister } from "../Components/Features/authenticationSlice";
import { useDemoMode } from "../demo/useDemoMode";
import { DEMO_ACCOUNTS, DEMO_PASSWORD } from "../demo/demoContent";

function ReuseableAuthenticationForm({
  fields = [{ name: "abc", type: "text", placeholder: "Backup Field" }],
  handler,
}) {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const demo = useDemoMode();
  const [serverError, setServerError] = useState("");
  const [demoLoading, setDemoLoading] = useState(null);
  const [selectedRole, setSelectedRole] = useState("reader");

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
        await dispatch(
          userRegister({
            name: data.name,
            email: data.email,
            password: data.password,
            role: selectedRole,
          })
        ).unwrap();
        await dispatch(
          userLogin({ email: data.email, password: data.password })
        ).unwrap();
        navigate("/");
      } else if (handler === "login") {
        await dispatch(
          userLogin({ email: data.email, password: data.password })
        ).unwrap();
        navigate("/");
      }
    } catch (error) {
      const message =
        typeof error === "string"
          ? error
          : error?.message || "Something went wrong";
      if (handler === "login") {
        setError("email", { type: "manual", message });
      }
      setServerError(
        demo.active
          ? `${message} In demo mode, try one of the demo accounts below.`
          : message
      );
    }
  };

  const loginDemoAccount = async (account) => {
    setServerError("");
    setDemoLoading(account.key);
    try {
      await dispatch(
        userLogin({ email: account.email, password: DEMO_PASSWORD })
      ).unwrap();
      navigate(
        account.role === "admin"
          ? "/admin"
          : account.role === "author"
          ? "/author"
          : "/"
      );
    } catch (error) {
      const message =
        typeof error === "string"
          ? error
          : error?.message || "Failed to sign in.";
      setServerError(message);
    } finally {
      setDemoLoading(null);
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
        {demo.active && (
          <Chip
            label="Demo mode — no backend required"
            size="small"
            sx={{
              display: "flex",
              width: "fit-content",
              mx: "auto",
              mb: 2,
              fontWeight: 700,
              bgcolor: "background.default",
              border: "1px solid",
              borderColor: "divider",
            }}
          />
        )}

        <Typography variant="h5" sx={{ textAlign: "center", fontWeight: 700, mb: 0.5, letterSpacing: "-0.02em" }}>
          {isRegister ? "Create Account" : "Welcome Back"}
        </Typography>
        <Typography variant="body2" sx={{ textAlign: "center", color: "text.secondary", mb: 3 }}>
          {isRegister
            ? demo.active
              ? "Create a browser-only reader account to explore the demo"
              : "Sign up to read and share stories"
            : demo.active
            ? "Sign in with a demo account, or use your own credentials"
            : "Sign in to continue your journey"}
        </Typography>

        {serverError && <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}>{serverError}</Alert>}

        {/* Role selector — only shown on the register form */}
        {isRegister && (
          <Box sx={{ mb: 1 }}>
            <Typography variant="body2" sx={{ fontWeight: 600, mb: 1, color: "text.secondary", textAlign: "center" }}>
              I want to join as
            </Typography>
            <ToggleButtonGroup
              value={selectedRole}
              exclusive
              onChange={(_, value) => { if (value) setSelectedRole(value); }}
              fullWidth
              sx={{ gap: 1 }}
            >
              <ToggleButton
                value="reader"
                sx={{
                  flex: 1,
                  py: 1.2,
                  borderRadius: "10px !important",
                  border: "1px solid",
                  borderColor: "divider",
                  flexDirection: "column",
                  gap: 0.5,
                  "&.Mui-selected": {
                    bgcolor: "primary.main",
                    color: "primary.contrastText",
                    borderColor: "primary.main",
                    "&:hover": { bgcolor: "primary.dark" },
                  },
                }}
              >
                <MenuBookIcon fontSize="small" />
                <Typography variant="caption" fontWeight={700}>Reader</Typography>
                <Typography variant="caption" sx={{ fontSize: 10, opacity: 0.8, lineHeight: 1.2 }}>
                  Browse &amp; enjoy blogs
                </Typography>
              </ToggleButton>
              <ToggleButton
                value="author"
                sx={{
                  flex: 1,
                  py: 1.2,
                  borderRadius: "10px !important",
                  border: "1px solid",
                  borderColor: "divider",
                  flexDirection: "column",
                  gap: 0.5,
                  "&.Mui-selected": {
                    bgcolor: "primary.main",
                    color: "primary.contrastText",
                    borderColor: "primary.main",
                    "&:hover": { bgcolor: "primary.dark" },
                  },
                }}
              >
                <EditNoteIcon fontSize="small" />
                <Typography variant="caption" fontWeight={700}>Author</Typography>
                <Typography variant="caption" sx={{ fontSize: 10, opacity: 0.8, lineHeight: 1.2 }}>
                  Write &amp; publish blogs
                </Typography>
              </ToggleButton>
            </ToggleButtonGroup>
          </Box>
        )}

        <Box component="form" onSubmit={handleSubmit(onSubmit)} sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
          {fields.map((eachField) => (
            <Controller
              key={eachField.name}
              control={control}
              name={eachField.name}
              rules={{
                required: `${eachField.placeholder} is required`,
                ...(isRegister && eachField.name === "password" && {
                  pattern: {
                    value: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/,
                    message: "Min 8 chars with uppercase, lowercase, number & special character",
                  },
                }),
                ...(isRegister && eachField.name === "confirmPassword" && {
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

          <Button type="submit" variant="contained" color="primary" fullWidth disabled={isSubmitting} sx={{ mt: 1, py: 1.5, fontWeight: 700, borderRadius: 2 }}>
            {isSubmitting ? "Please wait..." : isRegister ? "Create Account" : "Sign In"}
          </Button>
        </Box>

        {/* One-click demo accounts for reviewers, recruiters and clients */}
        {!isRegister && (
          <Box sx={{ mt: 4, pt: 3, borderTop: "1px solid", borderColor: "divider" }}>
            <Typography variant="caption" sx={{ display: "block", textAlign: "center", fontWeight: 700, color: "text.secondary", letterSpacing: 1, textTransform: "uppercase", mb: 1.5 }}>
              {demo.active ? "One-Click Demo Accounts" : "Seeded Demo Accounts"}
            </Typography>
            <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
              {DEMO_ACCOUNTS.map((account) => (
                <Button
                  key={account.email}
                  variant="outlined"
                  size="small"
                  disabled={Boolean(demoLoading) || isSubmitting}
                  onClick={() => loginDemoAccount(account)}
                  sx={{
                    justifyContent: "space-between",
                    py: 1,
                    px: 1.5,
                    borderRadius: 2,
                    borderColor: "divider",
                    color: "text.primary",
                    "&:hover": { borderColor: "text.primary", bgcolor: "action.hover" },
                  }}
                >
                  <Box sx={{ textAlign: "left" }}>
                    <Typography variant="body2" sx={{ fontWeight: 700 }}>
                      {demoLoading === account.key ? "Opening..." : `${account.label} demo`}
                    </Typography>
                    <Typography variant="caption" sx={{ color: "text.secondary", display: "block" }}>
                      {account.email}
                    </Typography>
                  </Box>
                  <Typography variant="caption" sx={{ bgcolor: "background.default", px: 1, py: 0.5, borderRadius: 1, fontWeight: 600, color: "text.secondary" }}>
                    {account.tagline.split(",")[0]}
                  </Typography>
                </Button>
              ))}
            </Box>
            <Typography variant="caption" color="text.secondary" sx={{ display: "block", textAlign: "center", mt: 1.5 }}>
              Password for every demo account: <strong>{DEMO_PASSWORD}</strong>
            </Typography>
          </Box>
        )}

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
