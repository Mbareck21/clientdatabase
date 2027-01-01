import "@fontsource/roboto/400.css";
import "@fontsource/roboto/500.css";
import "@fontsource/roboto/700.css";

import Box from "@mui/material/Box";
import Navbar from "../components/Navbar";
import { AuthProvider } from "./Providers";
import ThemeRegistry from "./ThemeRegistry";
import { AppRouterCacheProvider } from '@mui/material-nextjs/v15-appRouter';

export const metadata = {
	title: "Case Manager",
	description: "Track and manage immigration cases in one place.",
};

export default function RootLayout({ children }) {
	return (
		<html lang="en">
			<body>
				<AppRouterCacheProvider>
					<ThemeRegistry>
						<AuthProvider>
							<Navbar />
							<Box
								component="main"
								sx={{
									mt: { xs: 9, sm: 10 },
									px: { xs: 2, sm: 3 },
									pb: 5,
								}}
							>
								{children}
							</Box>
						</AuthProvider>
					</ThemeRegistry>
				</AppRouterCacheProvider>
			</body>
		</html>
	);
}
