import React, { useState } from "react";
import {
  AppBar,
  Box,
  Toolbar,
  Typography,
  IconButton,
  MenuItem,
  Menu,
  TextField,
  InputAdornment,
  Drawer,
  List,
  ListItemButton,
  ListItemText,
  Divider,
  Button,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import MenuIcon from "@mui/icons-material/Menu";
import AccountCircle from "@mui/icons-material/AccountCircle";
import SearchIcon from "@mui/icons-material/Search";
import CloseIcon from "@mui/icons-material/Close";
import { Link, useNavigate, useSearchParams } from "react-router";
import { useSelector, useDispatch } from "react-redux";
import { logout } from "../Features/authenticationSlice";

export default function Header() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const token = useSelector((state) => state.authentication.authentication.token);
  const auth = !!token;

  const [anchorEl, setAnchorEl] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState(searchParams.get("q") || "");

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/?q=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      navigate("/");
    }
    setDrawerOpen(false);
  };

  const handleLogout = () => {
    dispatch(logout());
    setAnchorEl(null);
    navigate("/login");
  };

  const navLinks = [
    ...(auth ? [{ label: "Write", to: "/create" }] : []),
    ...(auth ? [{ label: "Dashboard", to: "/author" }] : []),
    ...(!auth
      ? [
          { label: "Sign In", to: "/login" },
          { label: "Register", to: "/register" },
        ]
      : []),
  ];

  const drawerContent = (
    <Box sx={{ width: 280, pt: 2 }}>
      <Box sx={{ display: "flex", justifyContent: "flex-end", px: 1 }}>
        <IconButton onClick={() => setDrawerOpen(false)} aria-label="Close menu">
          <CloseIcon />
        </IconButton>
      </Box>
      <Box component="form" onSubmit={handleSearch} sx={{ px: 2, mb: 2 }}>
        <TextField
          fullWidth
          placeholder="Search stories..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon fontSize="small" />
              </InputAdornment>
            ),
          }}
        />
      </Box>
      <Divider />
      <List>
        {navLinks.map((link) => (
          <ListItemButton
            key={link.to}
            component={Link}
            to={link.to}
            onClick={() => setDrawerOpen(false)}
          >
            <ListItemText primary={link.label} />
          </ListItemButton>
        ))}
        {auth && (
          <>
            <ListItemButton component={Link} to="/profile" onClick={() => setDrawerOpen(false)}>
              <ListItemText primary="Profile" />
            </ListItemButton>
            <ListItemButton onClick={handleLogout}>
              <ListItemText primary="Logout" />
            </ListItemButton>
          </>
        )}
      </List>
    </Box>
  );

  return (
    <>
      <AppBar
        position="sticky"
        elevation={0}
        sx={{
          bgcolor: "background.paper",
          color: "text.primary",
          borderBottom: "1px solid",
          borderColor: "divider",
        }}
      >
        <Toolbar sx={{ gap: 2, maxWidth: 1180, width: "100%", mx: "auto", px: { xs: 2, md: 3 } }}>
          {isMobile && (
            <IconButton edge="start" onClick={() => setDrawerOpen(true)} aria-label="Open menu">
              <MenuIcon />
            </IconButton>
          )}

          <Box component={Link} to="/" sx={{ display: "flex", alignItems: "center", gap: 1.2, textDecoration: "none", color: "inherit" }}>
            <Box
              sx={{
                width: 32,
                height: 32,
                borderRadius: "10px",
                bgcolor: "primary.main",
                color: "primary.contrastText",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontWeight: 800,
                fontSize: "0.9rem",
              }}
            >
              R
            </Box>
            <Typography variant="h6" sx={{ fontWeight: 700, letterSpacing: "-0.02em" }}>
              Readium
            </Typography>
          </Box>

          {!isMobile && (
            <Box component="form" onSubmit={handleSearch} sx={{ flex: 1, maxWidth: 360, mx: 2 }}>
              <TextField
                fullWidth
                placeholder="Search stories..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon fontSize="small" sx={{ color: "text.secondary" }} />
                    </InputAdornment>
                  ),
                }}
                sx={{
                  "& .MuiOutlinedInput-root": {
                    bgcolor: "background.default",
                    "& fieldset": { borderColor: "divider" },
                  },
                }}
              />
            </Box>
          )}

          <Box sx={{ flexGrow: 1 }} />

          {!isMobile &&
            navLinks.map((link) => (
              <Button
                key={link.to}
                component={Link}
                to={link.to}
                color="inherit"
                sx={{ color: "text.secondary", fontWeight: 600, "&:hover": { color: "text.primary" } }}
              >
                {link.label}
              </Button>
            ))}

          {auth && (
            <>
              <IconButton
                onClick={(e) => setAnchorEl(e.currentTarget)}
                aria-label="Account menu"
                sx={{
                  border: "1px solid",
                  borderColor: "divider",
                  transition: "all 0.2s ease",
                  "&:hover": { borderColor: "text.primary", bgcolor: "action.hover" },
                }}
              >
                <AccountCircle />
              </IconButton>
              <Menu
                anchorEl={anchorEl}
                open={Boolean(anchorEl)}
                onClose={() => setAnchorEl(null)}
                slotProps={{
                  paper: {
                    sx: { mt: 1, minWidth: 160, borderRadius: 2, border: "1px solid", borderColor: "divider" },
                  },
                }}
              >
                <MenuItem component={Link} to="/profile" onClick={() => setAnchorEl(null)}>
                  Profile
                </MenuItem>
                <MenuItem onClick={handleLogout}>Logout</MenuItem>
              </Menu>
            </>
          )}
        </Toolbar>
      </AppBar>

      <Drawer anchor="left" open={drawerOpen} onClose={() => setDrawerOpen(false)}>
        {drawerContent}
      </Drawer>
    </>
  );
}