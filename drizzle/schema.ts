import { sql } from "drizzle-orm";
import { integer, pgTable, text } from "drizzle-orm/pg-core";

export const opportunities = pgTable("opportunities", {
  id: text("id").primaryKey(),
  title: text("title").notNull(),
  institution: text("institution").notNull(),
  recruiter: text("recruiter").notNull(),
  modality: text("modality").notNull(),
  area: text("area").notNull(),
  location: text("location").notNull(),
  deadline: text("deadline").notNull(),
  slots: integer("slots").notNull().default(1),
  compensation: text("compensation").notNull().default(""),
  description: text("description").notNull().default(""),
  requirements: text("requirements").notNull().default(""),
  status: text("status").notNull().default("pendente"),
  createdAt: text("created_at").notNull().default(sql`now()`),
});

export const opportunityStages = pgTable("opportunity_stages", {
  id: text("id").primaryKey(),
  opportunityId: text("opportunity_id").notNull(),
  position: integer("position").notNull(),
  name: text("name").notNull(),
});

export const applications = pgTable("applications", {
  id: text("id").primaryKey(),
  opportunityId: text("opportunity_id").notNull(),
  candidateName: text("candidate_name").notNull(),
  candidateEmail: text("candidate_email").notNull(),
  course: text("course").notNull().default(""),
  status: text("status").notNull().default("em_analise"),
  stageIndex: integer("stage_index").notNull().default(0),
  createdAt: text("created_at").notNull().default(sql`now()`),
});

export const followedOrganizations = pgTable("followed_organizations", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  kind: text("kind").notNull(),
  sector: text("sector").notNull().default(""),
});

export const profiles = pgTable("profiles", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  role: text("role").notNull(),
  status: text("status").notNull().default("ativo"),
  organization: text("organization").notNull().default(""),
  sector: text("sector").notNull().default(""),
  course: text("course").notNull().default(""),
  phone: text("phone").notNull().default(""),
  bio: text("bio").notNull().default(""),
  skills: text("skills").notNull().default(""),
});

export const modalities = pgTable("modalities", {
  id: text("id").primaryKey(),
  name: text("name").notNull().unique(),
});