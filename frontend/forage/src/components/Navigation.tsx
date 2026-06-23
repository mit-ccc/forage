import type { ReactNode } from "react";
import { useState } from "react";
import { useLocation } from "react-router";
import {
  AppBar,
  Avatar,
  Box,
  Button,
  Divider,
  IconButton,
  Menu,
  MenuItem,
  Drawer,
  Toolbar,
  Typography,
  Stack,
  Alert,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import MenuIcon from "@mui/icons-material/Menu";
import { LoginForm } from "@/components/LoginForm";
import { useAuth } from "@/hooks/useAuth";
import { SimpleDialog } from "@/components/SimpleDialog";
import { CSS_VARS } from "@/styles";

type MobileLinksSlot = ReactNode | ((closeMenu: () => void) => ReactNode);

interface NavigationProps {
  links?: ReactNode;
  mobileLinks?: MobileLinksSlot;
  controls?: ReactNode;
  appLogo?: ReactNode;
  appLogoTo?: string;
  useLoginDialog?: boolean;
}

/**
 *
 */
const Navigation = function ({
  appLogo,
  links,
  mobileLinks,
  controls,
  appLogoTo,
  useLoginDialog = false,
}: NavigationProps) {
  const { user, logout, loading, isOpenLoginDialog, setShowLoginDialog, logoutReason } = useAuth();
  const [userMenuAnchor, setUserMenuAnchor] = useState<null | HTMLElement>(null);
  const isUserMenuOpen = Boolean(userMenuAnchor);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const location = useLocation();
  const loginUrl = "/login";
  const hasLinks = Boolean(links || mobileLinks);
  const renderMobileLinks = () => {
    if (typeof mobileLinks === "function") {
      return mobileLinks(() => setMobileDrawerOpen(false));
    }
    return mobileLinks || links;
  };

  return (
    <AppBar
      color="inherit"
      position="fixed"
      sx={{
        width: "100%",
        borderRadius: 0,
        borderBottom: "1px solid",
        borderBottomColor: "divider",
        display: "flex",
        overflow: "hidden",
      }}
      elevation={0}
    >
      <Toolbar
        sx={{
          justifyContent: "space-between",
          px: { xs: 1, sm: 2 },
          minHeight: {
            xs: 0,
            sm: 0,
            md: 0,
          },
          height: `var(${CSS_VARS.primaryNavHeight}, 40px)`,
        }}
      >
        <Box
          sx={{
            flex: 1,
            display: "flex",
            alignItems: "center",
            gap: 1,
            height: "100%",
          }}
        >
          {hasLinks && (
            <IconButton
              color="primary"
              aria-label="Open menu"
              onClick={() => setMobileDrawerOpen(true)}
              sx={{ display: { md: "none" } }}
              size="small"
            >
              <MenuIcon fontSize="medium" />
            </IconButton>
          )}
          <Box
            sx={{
              display: { xs: "none", md: "flex" },
              alignItems: "center",
              gap: 1,
              height: "100%",
            }}
          >
            {links}
          </Box>
        </Box>
        <Box
          onClick={() => {
            if (appLogoTo && location.pathname === appLogoTo) {
              window.scrollTo({ top: 0, behavior: "smooth" });
            }
          }}
          sx={{
            flex: "0 0 auto",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            height: { xs: 30, sm: 34 },
          }}
        >
          {appLogo}
        </Box>
        <Stack
          spacing={{ xs: 0.5, sm: 1, md: 1.5 }}
          direction={"row"}
          sx={{ flex: 1, alignItems: "center", justifyContent: "flex-end" }}
        >
          {controls && (
            <Box sx={{ display: { xs: "none", sm: "flex" }, alignItems: "center" }}>{controls}</Box>
          )}
          {user ? (
            <>
              <IconButton
                size="small"
                onClick={(event) => setUserMenuAnchor(event.currentTarget)}
                aria-controls={isUserMenuOpen ? "nav-user-menu" : undefined}
                aria-haspopup="true"
                aria-expanded={isUserMenuOpen ? "true" : undefined}
              >
                <Avatar sx={{ bgcolor: "primary.main", width: 26, height: 26 }} />
              </IconButton>
              <Menu
                id="nav-user-menu"
                anchorEl={userMenuAnchor}
                open={isUserMenuOpen}
                onClose={() => setUserMenuAnchor(null)}
                anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
                transformOrigin={{ vertical: "top", horizontal: "right" }}
              >
                <MenuItem disabled>
                  <Typography variant="body2" noWrap>
                    {user.email}
                  </Typography>
                </MenuItem>
                <MenuItem
                  onClick={() => {
                    setUserMenuAnchor(null);
                    logout();
                  }}
                >
                  Logout
                </MenuItem>
              </Menu>
            </>
          ) : useLoginDialog ? (
            <Button
              color="primary"
              variant="outlined"
              onClick={() => setShowLoginDialog(true)}
              size="small"
              loading={loading}
            >
              Login
            </Button>
          ) : (
            <Button color="primary" component="a" href={loginUrl}>
              Login
            </Button>
          )}
        </Stack>
      </Toolbar>
      {hasLinks && (
        <Drawer
          anchor="left"
          variant="temporary"
          open={mobileDrawerOpen}
          onClose={() => setMobileDrawerOpen(false)}
          ModalProps={{ keepMounted: true }}
          slotProps={{
            paper: {
              sx: {
                minWidth: 300,
              },
            },
          }}
          sx={{
            display: { xs: "block", md: "none" },
          }}
        >
          <Stack
            direction="row"
            sx={{ alignItems: "center", justifyContent: "space-between", p: 2 }}
          >
            <Typography variant="h3" mb={0}>
              Menu
            </Typography>
            <IconButton
              sx={{
                border: 1,
                borderColor: "divider",
              }}
              aria-label="Close"
              onClick={() => setMobileDrawerOpen(false)}
              size="small"
            >
              <CloseIcon fontSize="small" />
            </IconButton>
          </Stack>
          <Divider />
          <Box py={1}>{renderMobileLinks()}</Box>
        </Drawer>
      )}
      {useLoginDialog && (
        <SimpleDialog
          id="login-dialog"
          title="Login"
          descriptionId={"login-dialog-description"}
          open={isOpenLoginDialog}
          onClose={() => setShowLoginDialog(false)}
        >
          {logoutReason === "inactivity" ? (
            <Alert severity="error" sx={{ mb: 4 }} variant="outlined">
              You&apos;ve been logged out due to inactivity. Please log back in to access your
              account.
            </Alert>
          ) : (
            <Typography variant="h6" id="login-dialog-description" sx={{ mb: 2 }}>
              Log in to your Cortico account to access more Forage features and datasets.
            </Typography>
          )}
          <LoginForm
            onSuccess={() => setShowLoginDialog(false)}
            showCorticoCta={logoutReason !== "inactivity"}
          />
        </SimpleDialog>
      )}
    </AppBar>
  );
};

export { Navigation };
