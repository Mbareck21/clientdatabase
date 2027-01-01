"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
	Alert,
	Autocomplete,
	Box,
	Stack,
	Grid,
	Paper,
	Container,
	Typography,
	Divider,
	TextField,
	MenuItem,
	Button,
	CircularProgress,
} from '@mui/material';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import dayjs from "dayjs";
import ConfirmDialog from "./ConfirmDialog";
import { useNotify } from "./Notify";

const caseTypes = ["Green Card", "Asylum", "EAD", "EAD Renewal", "CAM", "Citizenship Cert", "P-3", "I-730", "CAM-Reparole"];
// Suggestions only: the field still accepts any text. These four get a color in the table.
const caseStatuses = ["Applied", "Pending", "Approved", "Denied"];
const textFields = ["principalApplicant", "contact", "country", "caseSize", "caseType", "receipt", "caseStatus", "lawyer"];
const dateFields = [
	["applicationDate", "Application Date"],
	["interviewDate", "Interview Date"],
	["biometricsDate", "Biometrics Date"],
	["approvalDate", "Approval Date"],
	["denialDate", "Denial Date"],
	["caseClosingDate", "Case Closing Date"],
];

// A year typed as "24" is year 24, not 2024, so the year is checked too.
const isBadDate = (date) => date && (!date.isValid() || date.year() < 1900 || date.year() > 2099);

// An older record can have no answer for "Pending?". Keep it blank, not guessed.
const pendingValue = (value) => (value == null ? "" : value ? "yes" : "no");

const toFormData = (client) => ({
	...Object.fromEntries(textFields.map((field) => [field, client?.[field] ?? ""])),
	...Object.fromEntries(dateFields.map(([field]) => [field, client?.[field] ? dayjs(client[field]) : null])),
	pendingCase: client ? pendingValue(client.pendingCase) : "no",
});

function SectionTitle({ children }) {
	return (
		<Grid item xs={12}>
			<Typography variant="subtitle1" component="h2" sx={{ fontWeight: 700, color: 'text.primary' }}>
				{children}
			</Typography>
			<Divider sx={{ mt: 1 }} />
		</Grid>
	);
}

// Used for both "add" (no id) and "edit" (id and client given).
export default function ClientForm({ id, client }) {
	const isEdit = Boolean(id);
	const existingNotes = Array.isArray(client?.notes) ? client.notes : [];

	const [formData, setFormData] = useState(() => toFormData(client));
	const [newNote, setNewNote] = useState("");
	const [dirty, setDirty] = useState(false);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState(null);
	const [confirmLeave, setConfirmLeave] = useState(false);
	const router = useRouter();
	const notify = useNotify();

	// Warn before a reload, a closed tab or a menu link loses typed data.
	useEffect(() => {
		if (!dirty) return;
		const warn = (event) => event.preventDefault();
		const stopLink = (event) => {
			if (!event.target.closest?.("a[href]")) return;
			event.preventDefault();
			event.stopPropagation();
			setConfirmLeave(true);
		};
		window.addEventListener("beforeunload", warn);
		window.addEventListener("click", stopLink, true);
		return () => {
			window.removeEventListener("beforeunload", warn);
			window.removeEventListener("click", stopLink, true);
		};
	}, [dirty]);

	const setValue = (field, value) => {
		setDirty(true);
		setFormData((prev) => ({ ...prev, [field]: value }));
	};

	const field = (name) => ({
		fullWidth: true,
		name,
		value: formData[name],
		onChange: (e) => setValue(name, e.target.value),
	});

	// Keep an older case type that is no longer in the list, so it does not show as blank.
	const typeOptions = formData.caseType && !caseTypes.includes(formData.caseType)
		? [formData.caseType, ...caseTypes]
		: caseTypes;

	const handleSubmit = async (event) => {
		event.preventDefault();
		setError(null);

		if (dateFields.some(([name]) => isBadDate(formData[name]))) {
			setError("One of the dates is not complete. Type the full year, or clear the date marked in red.");
			return;
		}

		setLoading(true);
		const payload = {
			...formData,
			pendingCase: formData.pendingCase || undefined,
			notes: newNote.trim() ? [...existingNotes, { content: newNote, date: new Date() }] : existingNotes,
		};

		try {
			const res = await fetch(isEdit ? `/api/clients/${id}` : "/api/clients", {
				method: isEdit ? "PUT" : "POST",
				headers: { "Content-type": "application/json" },
				body: JSON.stringify(payload),
			});
			if (!res.ok) {
				setError(res.status === 401
					? "Your session has ended. Sign in again in another tab, then save here."
					: "The client was not saved. Your entries are still here. Try again.");
				setLoading(false);
				return;
			}
			// "loading" stays on until the page changes, so a second click cannot save twice.
			setDirty(false);
			notify(isEdit ? "Changes saved" : "Client added");
			router.push("/dashboard");
			// Drop the cached edit page, so the Back button cannot bring back the old record.
			router.refresh();
		} catch (err) {
			console.error(err);
			setError("The client was not saved. Check your connection and try again.");
			setLoading(false);
		}
	};

	const leave = () => router.push("/dashboard");

	return (
		<Container maxWidth="md" disableGutters sx={{ py: 2 }}>
			<Paper elevation={2} sx={{ p: { xs: 2, sm: 4 } }} component="form" onSubmit={handleSubmit} autoComplete="off">
				<Typography variant="h5" component="h1" sx={{ fontWeight: 700, mb: 3 }}>
					{isEdit ? "Edit Client" : "Add New Client"}
				</Typography>
				<LocalizationProvider dateAdapter={AdapterDayjs}>
					<Grid container spacing={2}>
						<SectionTitle>Applicant Information</SectionTitle>
						<Grid item xs={12} sm={6} md={4}>
							<TextField {...field("principalApplicant")} label="Principal Applicant" required={!isEdit || Boolean(client.principalApplicant)} />
						</Grid>
						<Grid item xs={12} sm={6} md={4}>
							<TextField {...field("contact")} label="Contact" required={!isEdit} />
						</Grid>
						<Grid item xs={12} sm={6} md={4}>
							<TextField {...field("country")} label="Country" required={!isEdit} />
						</Grid>
						<Grid item xs={12} sm={6} md={4}>
							<TextField {...field("caseSize")} label="Case Size" type="number" required={!isEdit}
								helperText="Number of people in the case" inputProps={isEdit ? undefined : { min: 1, step: 1 }} />
						</Grid>

						<SectionTitle>Case Details</SectionTitle>
						<Grid item xs={12} sm={6} md={4}>
							<TextField {...field("caseType")} select label="Case Type" required={!isEdit}>
								{typeOptions.map((option) => (
									<MenuItem key={option} value={option}>{option}</MenuItem>
								))}
							</TextField>
						</Grid>
						<Grid item xs={12} sm={6} md={4}>
							<TextField {...field("pendingCase")} select label="Pending?">
								<MenuItem value="yes">Yes</MenuItem>
								<MenuItem value="no">No</MenuItem>
							</TextField>
						</Grid>
						<Grid item xs={12} sm={6} md={4}>
							<TextField {...field("receipt")} label="Receipt" />
						</Grid>
						<Grid item xs={12} sm={6} md={4}>
							<Autocomplete
								freeSolo
								options={caseStatuses}
								filterOptions={(options) => options}
								inputValue={formData.caseStatus}
								onInputChange={(_event, value) => {
									if (value !== formData.caseStatus) setValue("caseStatus", value);
								}}
								renderInput={(params) => <TextField {...params} name="caseStatus" label="Case Status" />}
							/>
						</Grid>
						<Grid item xs={12} sm={6} md={4}>
							<TextField {...field("lawyer")} label="Lawyer" />
						</Grid>

						<SectionTitle>Key Dates</SectionTitle>
						{dateFields.map(([name, label]) => (
							<Grid item xs={12} sm={6} md={4} key={name}>
								<DatePicker label={label} value={formData[name]} onChange={(value) => setValue(name, value)}
									slotProps={{ textField: { fullWidth: true }, field: { clearable: true } }} />
							</Grid>
						))}

						<SectionTitle>Notes</SectionTitle>
						{existingNotes.length > 0 && (
							<Grid item xs={12}>
								<Stack spacing={1} sx={{ mb: 1 }}>
									{existingNotes.map((note, i) => (
										<Box key={note._id ?? i} sx={{ p: 1.5, bgcolor: 'action.hover', borderRadius: 1 }}>
											<Typography variant="body2" sx={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{note.content}</Typography>
											{note.date && (
												<Typography variant="caption" color="text.secondary">
													{dayjs(note.date).format("MMM D, YYYY")}
												</Typography>
											)}
										</Box>
									))}
								</Stack>
							</Grid>
						)}
						<Grid item xs={12}>
							<TextField fullWidth name="notes" label={isEdit ? "Add a Note" : "Notes"} multiline minRows={3}
								value={newNote} onChange={(e) => { setDirty(true); setNewNote(e.target.value); }} />
						</Grid>
					</Grid>

					{error && <Alert severity="error" sx={{ mt: 3 }}>{error}</Alert>}

					<Stack direction="row" spacing={2} justifyContent="flex-end" sx={{ mt: 4 }}>
						<Button variant="outlined" color="inherit" onClick={() => (dirty ? setConfirmLeave(true) : leave())} disabled={loading}>
							Cancel
						</Button>
						<Button type="submit" variant="contained" color="primary" disabled={loading}
							startIcon={loading ? <CircularProgress size={18} color="inherit" /> : null}>
							{loading ? "Saving..." : isEdit ? "Save Changes" : "Add Client"}
						</Button>
					</Stack>
				</LocalizationProvider>
			</Paper>

			<ConfirmDialog
				open={confirmLeave}
				title="Leave without saving?"
				text="What you typed on this page will be lost."
				confirmLabel="Leave"
				cancelLabel="Keep editing"
				onConfirm={leave}
				onCancel={() => setConfirmLeave(false)}
			/>
		</Container>
	);
}
