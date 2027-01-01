import ClientForm from "@/components/ClientForm";
import { Button, Typography } from "@mui/material";
import connectMongoDB from "@/lib/mongodb";
import Client from "@/models/client";
import mongoose from "mongoose";

// Read the client directly from the database. Doing the query here (instead of
// fetching the now-protected /api/clients/[id] route) avoids the server-side
// fetch dropping the session cookie. Page access is gated by middleware.
const getClientById = async (id) => {
  if (!mongoose.Types.ObjectId.isValid(id)) return { client: null };
  try {
    await connectMongoDB();
    const client = await Client.findById(id).lean();
    // Serialize for the client component (ObjectId / Date -> plain values).
    return { client: JSON.parse(JSON.stringify(client)) };
  } catch (error) {
    console.error("Failed to load client:", error.message);
    return { client: null, failed: true };
  }
};

export default async function EditClient({ params }) {
  const { id } = await params;
  const { client, failed } = await getClientById(id);

  if (!client) {
    return (
      <>
        <Typography variant="h5" component="h1" sx={{ mb: 1 }}>
          {failed ? "This client could not be loaded" : "Client not found"}
        </Typography>
        <Typography color="text.secondary" sx={{ mb: 3 }}>
          {failed
            ? "The database did not answer. Reload this page to try again."
            : "The client may have been deleted."}
        </Typography>
        <Button href="/dashboard" variant="contained">Back to clients</Button>
      </>
    );
  }

  return <ClientForm id={id} client={client} />;
}
