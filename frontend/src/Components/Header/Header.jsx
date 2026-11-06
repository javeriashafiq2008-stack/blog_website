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
  Avatar,
  Chip,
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
import { getImageUrl } from "../../utils/imageUtils";

export default function Header() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const token = useSelector((state) => state.authentication.authentication.token);
  const user = useSelector((state) => state.authentication.authentication.user);
  const auth = !!token;
  const role = !user?.role || user?.role === "user" ? "reader" : user?.role;
  const isAuthor = role === "author" || role === "admin";
  const isAdmin = role === "admin";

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
    ...(auth && isAuthor ? [{ label: "Write", to: "/create" }] : []),
    ...(auth && isAuthor ? [{ label: "Dashboard", to: "/author" }] : []),
    ...(auth && isAdmin ? [{ label: "Admin", to: "/admin" }] : []),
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
                  p: 0.5,
                  border: "1px solid",
                  borderColor: "divider",
                  transition: "all 0.2s ease",
                  "&:hover": { borderColor: "text.primary", bgcolor: "action.hover" },
                }}
              >
                {user?.profileImage ? (
                  <Avatar
                    src={getImageUrl(user.profileImage)}
                    sx={{ width: 28, height: 28 }}
                  />
                ) : (
                  <Avatar
                    sx={{ width: 28, height: 28, bgcolor: "primary.main", fontSize: 13, fontWeight: 700 }}
                  >
                    {(user?.name || user?.email || "U").charAt(0).toUpperCase()}
                  </Avatar>
                )}
              </IconButton>
              <Menu
                anchorEl={anchorEl}
                open={Boolean(anchorEl)}
                onClose={() => setAnchorEl(null)}
                slotProps={{
                  paper: {
                    sx: { mt: 1.5, minWidth: 200, borderRadius: 2.5, border: "1px solid", borderColor: "divider", p: 0.5 },
                  },
                }}
              >
                <Box sx={{ px: 2, py: 1 }}>
                  <Typography variant="body2" sx={{ fontWeight: 700 }}>
                    {user?.name || user?.email?.split("@")[0]}
                  </Typography>
                  <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>
                    {user?.email}
                  </Typography>
                  <Chip
                    label={user?.role || "reader"}
                    size="small"
                    sx={{
                      mt: 0.75,
                      textTransform: "capitalize",
                      fontWeight: 700,
                      fontSize: "0.7rem",
                      height: 20,
                      bgcolor: "background.default",
                    }}
                  />
                </Box>
                <Divider sx={{ my: 1 }} />
                <MenuItem component={Link} to="/profile" onClick={() => setAnchorEl(null)}>
                  Profile & Settings
                </MenuItem>
                {isAuthor && (
                  <MenuItem component={Link} to="/author" onClick={() => setAnchorEl(null)}>
                    Author Studio
                  </MenuItem>
                )}
                {isAdmin && (
                  <MenuItem component={Link} to="/admin" onClick={() => setAnchorEl(null)}>
                    Admin Console
                  </MenuItem>
                )}
                <Divider sx={{ my: 1 }} />
                <MenuItem onClick={handleLogout} sx={{ color: "error.main", fontWeight: 600 }}>
                  Logout
                </MenuItem>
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