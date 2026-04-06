import express from "express";
import cors from "cors";
import helmet from "helmet";
import dotenv from "dotenv";
import notesRoutes from "./notesRoute";
import { corsOptions, errorHandler } from "@shared/middleware";

//load environment variables from .env file
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3003;

//set up middleware
app.use(cors(corsOptions()));
app.use(helmet());

//parse JSON bodies
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));

//setup routes
app.use("/notes", notesRoutes);

// Error handling middleware
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Notes service is running on port ${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV}`);
  console.log(`Health check endpoint: http://localhost:${PORT}/health`);
});

export default app;
