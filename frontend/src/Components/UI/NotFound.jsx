import { Box, Typography, Button } from "@mui/material";
import { useNavigate } from "react-router";

export default function NotFound() {
  const navigate = useNavigate();

  return (
    <Box
      sx={{
        minHeight: "70vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        px: 2,
        textAlign: "center",
      }}
    >
      <Typography
        variant="h1"
        sx={{ fontSize: { xs: "4rem", md: "6rem" }, fontWeight: 800, color: "text.primary", lineHeight: 1 }}
      >
        404
      </Typography>
      <Typography variant="h5" sx={{ fontWeight: 700, mt: 2, mb: 1 }}>
        Page not found
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 4, maxWidth: 400 }}>
        The page you are looking for does not exist or has been moved.
      </Typography>
      <Button variant="contained" color="primary" onClick={() => navigate("/")}>
        Back to Home
      </Button>
    </Box>
  );
}
