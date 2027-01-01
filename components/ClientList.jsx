'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { DataGrid, GridToolbar, GridToolbarContainer } from "@mui/x-data-grid";
import { GridToolbarQuickFilter } from '@mui/x-data-grid/components';
import getColumns from './columns'
import ConfirmDialog from "./ConfirmDialog";
import CustomNoRowsOverlay from "./CustomNoRowsOverlay";
import { useNotify } from "./Notify";
import { Alert, Box, Button, Typography } from "@mui/material";
import AddIcon from '@mui/icons-material/Add';
import Link from 'next/link'
import { dataGridColors } from "@/app/theme";

const FETCH_SIZE = 500;

function CustomToolbar() {
	return (
		<GridToolbarContainer sx={{ p: 1, gap: 1, flexWrap: 'wrap' }}>
			<GridToolbar />
			<Box sx={{ flex: 1, display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 1 }}>
				<GridToolbarQuickFilter placeholder="Search all clients" />
				<Button component={Link} href="/addClient" variant="contained" size="small" startIcon={<AddIcon />}
					sx={{ flexShrink: 0, whiteSpace: 'nowrap' }}>
					Add Client
				</Button>
			</Box>
		</GridToolbarContainer>
	);
}

// Load every client, not one page, so that search, filters and sorting cover
// the whole list and not only the rows on screen.
const fetchAllClients = async (signal) => {
	const byId = new Map();
	for (let page = 1; ; page++) {
		const res = await fetch(`/api/clients?page=${page}&limit=${FETCH_SIZE}`, { cache: "no-store", signal });
		if (!res.ok) {
			throw Object.assign(new Error('Failed to fetch clients'), { status: res.status });
		}
		const { clients, totalClients } = await res.json();
		clients.forEach((client) => byId.set(client._id, { ...client, id: client._id }));
		if (clients.length < FETCH_SIZE || byId.size >= totalClients) return [...byId.values()];
	}
};

const useClients = () => {
	const [clients, setClients] = useState([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState(null);
	const [attempt, setAttempt] = useState(0);

	useEffect(() => {
		const controller = new AbortController();
		setLoading(true);
		setError(null);
		fetchAllClients(controller.signal)
			.then((all) => {
				setClients(all);
				setLoading(false);
			})
			.catch((err) => {
				if (controller.signal.aborted) return;
				console.error(err);
				setError(err);
				setLoading(false);
			});
		return () => controller.abort();
	}, [attempt]);

	const retry = () => setAttempt((n) => n + 1);
	const removeFromList = (id) => setClients((prev) => prev.filter((client) => client.id !== id));

	return { clients, loading, error, retry, removeFromList };
};

function LoadError({ error, onRetry }) {
	const signedOut = error.status === 401;
	return (
		<Alert
			severity="error"
			action={signedOut
				? <Button color="inherit" size="small" href="/">Sign in</Button>
				: <Button color="inherit" size="small" onClick={onRetry}>Try again</Button>}
		>
			{signedOut
				? "Your session has ended. Sign in again to see the clients."
				: "The clients could not be loaded. Nothing was deleted."}
		</Alert>
	);
}

const ClientsList = () => {
	const { clients, loading, error, retry, removeFromList } = useClients();
	const notify = useNotify();

	const [toDelete, setToDelete] = useState(null);
	const [dialogOpen, setDialogOpen] = useState(false);
	const [deleting, setDeleting] = useState(false);
	const [deleteError, setDeleteError] = useState(null);
	const headingRef = useRef(null);

	const askDelete = useCallback((client) => {
		setToDelete(client);
		setDeleteError(null);
		setDialogOpen(true);
	}, []);

	const columns = useMemo(() => getColumns({ onDelete: askDelete }), [askDelete]);

	const confirmDelete = async () => {
		setDeleting(true);
		setDeleteError(null);
		try {
			const res = await fetch(`/api/clients?id=${toDelete.id}`, { method: "DELETE" });
			// 404 means that somebody else already deleted it, so the row must go too.
			if (!res.ok && res.status !== 404) {
				setDeleteError(res.status === 401
					? "Your session has ended. Sign in again to delete this client."
					: "The client was not deleted. Try again.");
				return;
			}
			removeFromList(toDelete.id);
			setDialogOpen(false);
			notify("Client deleted");
		} catch (err) {
			console.error(err);
			setDeleteError("The client was not deleted. Check your connection and try again.");
		} finally {
			setDeleting(false);
		}
	};

	return (
		<Box sx={{ maxWidth: 1400, mx: 'auto' }}>
			<Typography ref={headingRef} tabIndex={-1} variant="h5" component="h1" sx={{ fontWeight: 700, mb: 2, outline: "none" }}>
				Clients
			</Typography>
			{error ? <LoadError error={error} onRetry={retry} /> : (
				<Box
					sx={{
						height: 'auto',
						'& .super-app-theme--cell': {
							backgroundColor: dataGridColors.headerBg,
							color: dataGridColors.headerText,
						},
						'& .super-app': { color: dataGridColors.cellText },
						'& .super-app.gc': { backgroundColor: 'rgba(157, 255, 118, 0.49)' },
						'& .super-app.as': { backgroundColor: 'rgba(255, 157, 118, 0.49)' },
						'& .super-app.ad': { backgroundColor: '#DDD06A' },
						'& .super-app.adr': { backgroundColor: '#DDD06A' },
						'& .super-app.ca': { backgroundColor: 'rgba(157, 118, 255, 0.49)' },
						// Lighter than the other tints on purpose: the full colors made the text hard to read.
						'& .super-app.cc': { backgroundColor: 'rgba(0, 149, 182, 0.3)' },
						'& .super-app.c': { backgroundColor: 'rgba(0, 149, 182, 0.3)' },
						'& .super-app.p': { backgroundColor: 'rgba(193, 154, 107, 0.5)' },
						'& .super-app.i': { backgroundColor: '#E3DAC9' },
						'& .super-app.car': { backgroundColor: 'rgba(157, 118, 255, 0.49)' },
						'& .super-app-theme--header': {
							backgroundColor: dataGridColors.headerBg,
							color: dataGridColors.headerText,
							fontWeight: '700',
						},
					}}>

					<DataGrid
						autoHeight
						sx={{
							'--DataGrid-overlayHeight': '300px',
							bgcolor: 'background.paper',
							borderRadius: 2,
						}}
						rows={clients}
						loading={loading}
						density="compact"
						columns={columns}
						slots={{
							toolbar: CustomToolbar,
							noRowsOverlay: CustomNoRowsOverlay,
						}}
						initialState={{ pagination: { paginationModel: { pageSize: 20 } } }}
						pageSizeOptions={[20, 50, 100]}
						disableRowSelectionOnClick
					/>
				</Box>
			)}

			<ConfirmDialog
				open={dialogOpen}
				title="Delete this client?"
				text={`${toDelete?.principalApplicant || "This client"} and all of the case notes will be deleted. You cannot undo this.`}
				confirmLabel={deleting ? "Deleting..." : "Delete client"}
				error={deleteError}
				busy={deleting}
				onConfirm={confirmDelete}
				onCancel={() => setDialogOpen(false)}
				onExited={() => {
					// The deleted row took its button away, so keyboard focus needs a new place.
					if (document.activeElement === document.body) headingRef.current?.focus();
				}}
			/>
		</Box>
	);
}

export default ClientsList;
