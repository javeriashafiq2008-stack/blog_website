import { useState } from "react";
import {
  Alert,
  Box,
  Button,
  Chip,
  Snackbar,
  Stack,
  Typography,
} from "@mui/material";
import RestartAltIcon from "@mui/icons-material/RestartAlt";
import PersonOutlineIcon from "@mui/icons-material/PersonOutlineOutlined";
import AdminPanelSettingsOutlinedIcon from "@mui/icons-material/AdminPanelSettingsOutlined";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router";
import { useDemoMode } from "../../demo/useDemoMode";
import { demoModeMessage } from "../../demo/demoMode";
import { DEMO_ACCOUNTS, DEMO_PASSWORD } from "../../demo/demoContent";
import { resetDemo } from "../../demo/demoApi";
import { userLogin } from "../Features/authenticationSlice";

const accountFor = (key) => DEMO_ACCOUNTS.find((account) => account.key === key);

const darkButtonSx = {
  color: "rgba(255,255,255,0.9)",
  borderColor: "rgba(255,255,255,0.24)",
  fontWeight: 600,
  fontSize: "0.78rem",
  px: 1.5,
  py: 0.5,
  borderRadius: 2,
  textTransform: "none",
  "&:hover": {
    borderColor: "rgba(255,255,255,0.7)",
    bgcolor: "rgba(255,255,255,0.08)",
  },
};

export default function DemoBanner() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const demo = useDemoMode();
  const currentUser = useSelector(
    (state) => state.authentication.authentication.user
  );
  const authLoading = useSelector((state) => state.authentication.loading);

  const [signingIn, setSigningIn] = useState(null);
  const [error, setError] = useState("");

  if (!demo.active) return null;

  const openDemoAccount = async (key) => {
    const account = accountFor(key);
    if (!account) return;

    const target = key === "admin" ? "/admin" : "/author";
    const canOpen =
      key === "admin"
        ? currentUser?.role === "admin"
        : currentUser?.role === "author" || currentUser?.role === "admin";

    if (canOpen) {
      navigate(target);
      return;
    }

    setSigningIn(key);
    setError("");
    try {
      await dispatch(
        userLogin({ email: account.email, password: DEMO_PASSWORD })
      ).unwrap();
      navigate(target);
    } catch (loginError) {
      setError(
        typeof loginError === "string"
          ? loginError
          : "Could not open the demo account. Try again from the sign-in page."
      );
    } finally {
      setSigningIn(null);
    }
  };

  const handleReset = () => {
    const confirmed =
      typeof window === "undefined" ||
      window.confirm(
        "Reset the demo? Locally created stories, likes and profile changes in this browser will be removed."
      );
    if (!confirmed) return;
    resetDemo();
    window.location.reload();
  };

  return (
    <>
      <Box
        component="aside"
        aria-label="Demo mode notice"
        sx={{
          bgcolor: "#0b1220",
          color: "rgba(255,255,255,0.92)",
          borderBottom: "1px solid rgba(255,255,255,0.08)",
          backgroundImage:
            "radial-gradient(circle at 12% 0%, rgba(96,165,250,0.18), transparent 42%), radial-gradient(circle at 88% 120%, rgba(167,139,250,0.16), transparent 46%)",
        }}
      >
        <Box
          sx={{
            maxWidth: 1180,
            mx: "auto",
            px: { xs: 2, md: 3 },
            py: 1.1,
            display: "flex",
            alignItems: "center",
            gap: { xs: 1, md: 1.5 },
            flexWrap: "wrap",
          }}
        >
          <Chip
            label="LIVE DEMO"
            size="small"
            sx={{
              bgcolor: "rgba(96,165,250,0.18)",
              color: "#bfdbfe",
              fontWeight: 800,
              letterSpacing: 1,
              fontSize: "0.65rem",
              height: 22,
              border: "1px solid rgba(96,165,250,0.35)",
            }}
          />
          <Typography
            variant="body2"
            sx={{
              flex: "1 1 300px",
              minWidth: 0,
              color: "rgba(255,255,255,0.78)",
              lineHeight: 1.5,
              fontSize: "0.82rem",
            }}
          >
            {demoModeMessage(demo.reason)}
          </Typography>

          <Stack
            direction="row"
            spacing={1}
            useFlexGap
            flexWrap="wrap"
            sx={{ ml: { md: "auto" } }}
          >
            <Button
              size="small"
              variant="outlined"
              startIcon={<PersonOutlineIcon sx={{ fontSize: 15 }} />}
              onClick={() => openDemoAccount("author")}
              disabled={Boolean(signingIn) || authLoading}
              sx={darkButtonSx}
            >
              {signingIn === "author" ? "Opening..." : "Author view"}
            </Button>
            <Button
              size="small"
              variant="outlined"
              startIcon={
                <AdminPanelSettingsOutlinedIcon sx={{ fontSize: 15 }} />
              }
              onClick={() => openDemoAccount("admin")}
              disabled={Boolean(signingIn) || authLoading}
              sx={darkButtonSx}
            >
              {signingIn === "admin" ? "Opening..." : "Admin view"}
            </Button>
            <Button
              size="small"
              variant="text"
              startIcon={<RestartAltIcon sx={{ fontSize: 15 }} />}
              onClick={handleReset}
              sx={{
                ...darkButtonSx,
                border: 0,
                color: "rgba(255,255,255,0.62)",
                "&:hover": {
                  color: "white",
                  bgcolor: "rgba(255,255,255,0.08)",
                },
              }}
            >
              Reset
            </Button>
          </Stack>
        </Box>
      </Box>

      <Snackbar
        open={Boolean(error)}
        autoHideDuration={6000}
        onClose={() => setError("")}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert
          severity="warning"
          variant="filled"
          onClose={() => setError("")}
          sx={{ borderRadius: 2 }}
        >
          {error}
        </Alert>
      </Snackbar>
    </>
  );
}
