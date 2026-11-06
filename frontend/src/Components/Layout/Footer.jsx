import { Box, Typography, Link as MuiLink, Grid } from "@mui/material";
import { Link } from "react-router";

export default function Footer() {
  return (
    <Box
      component="footer"
      sx={{
        mt: "auto",
        borderTop: "1px solid",
        borderColor: "divider",
        bgcolor: "background.paper",
        py: { xs: 5, md: 6 },
        px: { xs: 2, md: 4 },
      }}
    >
      <Box sx={{ maxWidth: 1180, mx: "auto" }}>
        <Grid container spacing={4}>
          <Grid size={{ xs: 12, md: 5 }}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1.2, mb: 2 }}>
              <Box
                sx={{
                  width: 28,
                  height: 28,
                  borderRadius: "8px",
                  bgcolor: "primary.main",
                  color: "primary.contrastText",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontWeight: 800,
                  fontSize: "0.85rem",
                }}
              >
                R
              </Box>
              <Typography variant="h6" sx={{ fontWeight: 700, letterSpacing: "-0.02em" }}>
                Readium
              </Typography>
            </Box>
            <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 320, lineHeight: 1.7 }}>
              A minimalist platform for thoughtful writing. Discover stories, share ideas, and connect with authors.
            </Typography>
          </Grid>

          <Grid size={{ xs: 6, md: 3 }}>
            <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 2 }}>
              Explore
            </Typography>
            <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
              <MuiLink component={Link} to="/" underline="hover" color="text.secondary" sx={{ fontSize: 14 }}>
                Home
              </MuiLink>
              <MuiLink component={Link} to="/create" underline="hover" color="text.secondary" sx={{ fontSize: 14 }}>
                Write
              </MuiLink>
              <MuiLink component={Link} to="/author" underline="hover" color="text.secondary" sx={{ fontSize: 14 }}>
                Dashboard
              </MuiLink>
            </Box>
          </Grid>

          <Grid size={{ xs: 6, md: 4 }}>
            <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 2 }}>
              Account
            </Typography>
            <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
              <MuiLink component={Link} to="/login" underline="hover" color="text.secondary" sx={{ fontSize: 14 }}>
                Sign In
              </MuiLink>
              <MuiLink component={Link} to="/register" underline="hover" color="text.secondary" sx={{ fontSize: 14 }}>
                Create Account
              </MuiLink>
              <MuiLink component={Link} to="/profile" underline="hover" color="text.secondary" sx={{ fontSize: 14 }}>
                Profile
              </MuiLink>
            </Box>
          </Grid>
        </Grid>

        <Box
          sx={{
            mt: 5,
            pt: 3,
            borderTop: "1px solid",
            borderColor: "divider",
            display: "flex",
            flexDirection: { xs: "column", sm: "row" },
            justifyContent: "space-between",
            gap: 1,
          }}
        >
          <Typography variant="caption" color="text.secondary">
            © {new Date().getFullYear()} Readium. All rights reserved.
          </Typography>
         
        </Box>
      </Box>
    </Box>
  );
}
