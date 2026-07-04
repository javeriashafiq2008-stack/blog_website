import { Box, CircularProgress, Typography } from "@mui/material";

export default function PageLoader({ message = "Loading..." }) {
  return (
    <Box
      sx={{
        minHeight: "60vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 2,
      }}
      role="status"
      aria-live="polite"
    >
      <CircularProgress size={36} sx={{ color: "primary.main" }} />
      <Typography variant="body2" color="text.secondary">
        {message}
      </Typography>
    </Box>
  );
}
