'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
    AppBar,
    Toolbar,
    Button,
    Box,
    Chip,
    Avatar,
    Typography,
} from '@mui/material';
import GavelIcon from '@mui/icons-material/Gavel';
import LogoutIcon from '@mui/icons-material/Logout';
import { signOut, useSession } from 'next-auth/react';

export default function Navbar() {
    const { data: session, status } = useSession();
    const pathname = usePathname();
    const user = session?.user;
    const signedIn = status === 'authenticated';

    const navButtonSx = (href) => ({
        color: 'common.white',
        px: 2,
        borderRadius: 2,
        fontWeight: pathname === href ? 700 : 500,
        bgcolor: pathname === href ? 'rgba(255,255,255,0.16)' : 'transparent',
        '&:hover': { bgcolor: 'rgba(255,255,255,0.10)' },
    });

    return (
        <AppBar
            position="fixed"
            elevation={0}
            sx={{ bgcolor: 'appbar.main', borderBottom: '1px solid rgba(255,255,255,0.08)' }}
        >
            <Toolbar variant="regular" sx={{ gap: 1 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mr: { xs: 0, sm: 2 } }}>
                    <GavelIcon fontSize="small" sx={{ color: 'common.white' }} />
                    <Typography
                        variant="h6"
                        component={Link}
                        href={signedIn ? '/dashboard' : '/'}
                        sx={{
                            color: 'common.white',
                            textDecoration: 'none',
                            fontWeight: 700,
                            letterSpacing: 0.2,
                            whiteSpace: 'nowrap',
                        }}
                    >
                        Case Manager
                    </Typography>
                </Box>

                <Box component="nav" sx={{ display: 'flex', gap: 0.5, flexGrow: 1 }}>
                    {signedIn && (
                        <Button component={Link} href="/dashboard" sx={navButtonSx('/dashboard')}>Dashboard</Button>
                    )}
                </Box>

                {user?.name && (
                    <Chip
                        avatar={<Avatar>{user.name[0]?.toUpperCase()}</Avatar>}
                        label={user.name}
                        variant="outlined"
                        sx={{
                            display: { xs: 'none', sm: 'inline-flex' },
                            color: 'common.white',
                            borderColor: 'rgba(255,255,255,0.4)',
                            mr: 1,
                            '& .MuiChip-avatar': { color: 'common.white' },
                        }}
                    />
                )}

                {signedIn && (
                    <Button
                        variant="contained"
                        color="error"
                        aria-label="Logout"
                        onClick={() => signOut({ callbackUrl: '/' })}
                        sx={{ minWidth: { xs: 44, sm: 64 }, minHeight: { xs: 40, sm: 0 }, flexShrink: 0 }}
                    >
                        <LogoutIcon fontSize="small" sx={{ mr: { xs: 0, sm: 1 } }} />
                        <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' } }}>Logout</Box>
                    </Button>
                )}
                {status === 'unauthenticated' && pathname !== '/' && (
                    <Button component={Link} href="/" variant="contained" color="primary">
                        Sign in
                    </Button>
                )}
            </Toolbar>
        </AppBar>
    );
}
