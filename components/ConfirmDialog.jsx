'use client';
import {
	Alert,
	Button,
	Dialog,
	DialogActions,
	DialogContent,
	DialogContentText,
	DialogTitle,
} from '@mui/material';

export default function ConfirmDialog({
	open,
	title,
	text,
	confirmLabel,
	cancelLabel = 'Cancel',
	error,
	busy = false,
	onConfirm,
	onCancel,
	onExited,
}) {
	return (
		<Dialog
			open={open}
			onClose={busy ? undefined : onCancel}
			TransitionProps={{ onExited }}
			aria-labelledby="confirm-title"
			aria-describedby="confirm-text"
		>
			<DialogTitle id="confirm-title">{title}</DialogTitle>
			<DialogContent>
				<DialogContentText id="confirm-text" sx={{ overflowWrap: 'anywhere' }}>{text}</DialogContentText>
				{error && <Alert severity="error" sx={{ mt: 2 }}>{error}</Alert>}
			</DialogContent>
			<DialogActions sx={{ px: 3, pb: 2 }}>
				<Button color="inherit" onClick={onCancel} disabled={busy} autoFocus>{cancelLabel}</Button>
				<Button color="error" variant="contained" onClick={onConfirm} disabled={busy}>{confirmLabel}</Button>
			</DialogActions>
		</Dialog>
	);
}
