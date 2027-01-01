import * as React from 'react';
import Link from 'next/link';
import { GridActionsCellItem } from '@mui/x-data-grid';
import EditNoteIcon from '@mui/icons-material/EditNote';
import DeleteIcon from '@mui/icons-material/Delete';
import clsx from 'clsx';
import WarningIcon from '@mui/icons-material/Warning';
import DoneAllIcon from '@mui/icons-material/DoneAll';
import PendingIcon from '@mui/icons-material/Pending';
import FolderOpenIcon from '@mui/icons-material/FolderOpen';
import Chip from '@mui/material/Chip';

const statusStyles = {
	Approved: { color: '#3a5a40', icon: <DoneAllIcon fontSize="small" color="success" /> },
	Denied: { color: '#c00000', icon: <WarningIcon fontSize="small" color="error" /> },
	Applied: { color: '#005f92', icon: <FolderOpenIcon fontSize="small" color="info" /> },
	Pending: { color: '#a63a00', icon: <PendingIcon fontSize="small" color="warning" /> },
};

const caseTypeClass = {
	'Green Card': 'gc',
	'Asylum': 'as',
	'EAD': 'ad',
	'EAD Renewal': 'adr',
	'CAM': 'ca',
	'Citizenship Cert': 'cc',
	'Citizenship': 'c',
	'P-3': 'p',
	'I-730': 'i',
	'CAM-Reparole': 'car',
};

const headerClassName = 'super-app-theme--header';

// In version 7 of the data grid, valueGetter receives the cell value itself.
const dateColumn = (field, headerName) => ({
	field,
	headerName,
	headerClassName,
	type: "date",
	width: 155,
	valueGetter: (value) => (value ? new Date(value) : null),
});

export default function getColumns({ onDelete }) {
	return [
		{
			field: "principalApplicant",
			headerName: "Principal Applicant",
			headerClassName,
			width: 200,
			cellClassName: 'super-app-theme--cell',
		},
		// Second, so that edit and delete are on screen without scrolling the table.
		{
			field: "actions",
			type: "actions",
			headerName: "Actions",
			headerClassName,
			width: 100,
			cellClassName: "actions",
			getActions: ({ id, row }) => {
				const name = row.principalApplicant || "client";
				return [
					<GridActionsCellItem key="edit" icon={<EditNoteIcon />} label={`Edit ${name}`}
						component={Link} href={`/editClient/${id}`} color="primary" />,
					<GridActionsCellItem key="delete" icon={<DeleteIcon />} label={`Delete ${name}`}
						onClick={() => onDelete(row)} color="error" />,
				];
			},
		},
		{
			field: "contact",
			headerName: "Contact",
			headerClassName,
			width: 140,
		},
		{
			field: "caseSize",
			headerName: "Case Size",
			headerClassName,
			type: "number",
			width: 110,
		},
		{
			field: "country",
			headerName: "Country",
			headerClassName,
			width: 130,
		},
		{
			field: "pendingCase",
			headerName: "Pending Case",
			headerClassName,
			type: "boolean",
			width: 130,
			renderCell: ({ value }) => (value == null ? "" : value ? "Yes" : "No"),
		},
		dateColumn("applicationDate", "Application Date"),
		{
			field: "caseType",
			headerName: "Case Type",
			headerClassName,
			width: 140,
			cellClassName: ({ value }) => (value ? clsx('super-app', caseTypeClass[value]) : ''),
		},
		{
			field: "receipt",
			headerName: "Receipt",
			headerClassName,
			width: 140,
		},
		{
			field: "caseStatus",
			headerName: "Case Status",
			headerClassName,
			width: 140,
			renderCell: ({ value }) => {
				if (!value) return null;
				const style = statusStyles[value];
				return <Chip size="small" icon={style?.icon} label={value} sx={{ color: style?.color }} />;
			},
		},
		{
			field: "lawyer",
			headerName: "Lawyer",
			headerClassName,
			width: 140,
		},
		{
			field: "notes",
			headerName: "Latest Note",
			headerClassName,
			width: 240,
			valueGetter: (notes) => notes?.at(-1)?.content ?? "",
		},
		dateColumn("interviewDate", "Interview Date"),
		dateColumn("biometricsDate", "Biometrics Date"),
		dateColumn("approvalDate", "Approval Date"),
		dateColumn("denialDate", "Denial Date"),
		dateColumn("caseClosingDate", "Case Closing Date"),
	];
}
