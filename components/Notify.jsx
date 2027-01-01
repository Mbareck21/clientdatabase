'use client';
import { createContext, useCallback, useContext, useState } from 'react';
import { Alert, Snackbar } from '@mui/material';

const NotifyContext = createContext(() => {});

// Call the returned function with a message to confirm a finished action.
// It lives in the root layout, so the message survives a page change.
export const useNotify = () => useContext(NotifyContext);

export function NotifyProvider({ children }) {
	const [open, setOpen] = useState(false);
	const [message, setMessage] = useState('');

	const notify = useCallback((text) => {
		setMessage(text);
		setOpen(true);
	}, []);

	const close = (_event, reason) => {
		if (reason !== 'clickaway') setOpen(false);
	};

	return (
		<NotifyContext.Provider value={notify}>
			{children}
			<Snackbar
				open={open}
				autoHideDuration={5000}
				onClose={close}
				anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
			>
				<Alert severity="success" variant="filled" onClose={close}>{message}</Alert>
			</Snackbar>
		</NotifyContext.Provider>
	);
}
