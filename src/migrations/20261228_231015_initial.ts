import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-d1-sqlite'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.run(sql`CREATE TABLE \`media\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`alt\` text NOT NULL,
  	\`_objectkey\` text,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`url\` text,
  	\`thumbnail_u_r_l\` text,
  	\`filename\` text,
  	\`mime_type\` text,
  	\`filesize\` numeric,
  	\`width\` numeric,
  	\`height\` numeric
  );
  `)
  await db.run(sql`CREATE INDEX \`media_updated_at_idx\` ON \`media\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`media_created_at_idx\` ON \`media\` (\`created_at\`);`)
  await db.run(sql`CREATE UNIQUE INDEX \`media_filename_idx\` ON \`media\` (\`filename\`);`)
  await db.run(sql`CREATE TABLE \`messages\` (
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`name\` text NOT NULL,
  	\`email\` text,
  	\`phone\` text,
  	\`subject\` text NOT NULL,
  	\`text\` text NOT NULL,
  	\`status\` text DEFAULT 'waiting' NOT NULL,
  	\`error\` text,
  	\`sends\` numeric DEFAULT 0 NOT NULL,
  	\`resend_id\` text,
  	\`sent_at\` text,
  	\`is_test\` integer DEFAULT false,
  	\`history\` text,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL
  );
  `)
  await db.run(sql`CREATE INDEX \`messages_updated_at_idx\` ON \`messages\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`messages_created_at_idx\` ON \`messages\` (\`created_at\`);`)
  await db.run(sql`CREATE TABLE \`users_sessions\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`created_at\` text,
  	\`expires_at\` text NOT NULL,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`users\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`users_sessions_order_idx\` ON \`users_sessions\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`users_sessions_parent_id_idx\` ON \`users_sessions\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`users\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`name\` text NOT NULL,
  	\`role\` text DEFAULT 'editor' NOT NULL,
  	\`sign_in_hash\` text,
  	\`sign_in_expires\` numeric,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`email\` text NOT NULL,
  	\`reset_password_token\` text,
  	\`reset_password_expiration\` text,
  	\`salt\` text,
  	\`hash\` text,
  	\`reset_password_requested_at\` text,
  	\`login_attempts\` numeric DEFAULT 0,
  	\`lock_until\` text
  );
  `)
  await db.run(sql`CREATE INDEX \`users_updated_at_idx\` ON \`users\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`users_created_at_idx\` ON \`users\` (\`created_at\`);`)
  await db.run(sql`CREATE UNIQUE INDEX \`users_email_idx\` ON \`users\` (\`email\`);`)
  await db.run(sql`CREATE TABLE \`payload_kv\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`key\` text NOT NULL,
  	\`data\` text NOT NULL
  );
  `)
  await db.run(sql`CREATE UNIQUE INDEX \`payload_kv_key_idx\` ON \`payload_kv\` (\`key\`);`)
  await db.run(sql`CREATE TABLE \`payload_locked_documents\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`global_slug\` text,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL
  );
  `)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_global_slug_idx\` ON \`payload_locked_documents\` (\`global_slug\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_updated_at_idx\` ON \`payload_locked_documents\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_created_at_idx\` ON \`payload_locked_documents\` (\`created_at\`);`)
  await db.run(sql`CREATE TABLE \`payload_locked_documents_rels\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`order\` integer,
  	\`parent_id\` integer NOT NULL,
  	\`path\` text NOT NULL,
  	\`media_id\` integer,
  	\`messages_id\` text,
  	\`users_id\` integer,
  	FOREIGN KEY (\`parent_id\`) REFERENCES \`payload_locked_documents\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`media_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`messages_id\`) REFERENCES \`messages\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`users_id\`) REFERENCES \`users\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_order_idx\` ON \`payload_locked_documents_rels\` (\`order\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_parent_idx\` ON \`payload_locked_documents_rels\` (\`parent_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_path_idx\` ON \`payload_locked_documents_rels\` (\`path\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_media_id_idx\` ON \`payload_locked_documents_rels\` (\`media_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_messages_id_idx\` ON \`payload_locked_documents_rels\` (\`messages_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_users_id_idx\` ON \`payload_locked_documents_rels\` (\`users_id\`);`)
  await db.run(sql`CREATE TABLE \`payload_preferences\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`key\` text,
  	\`value\` text,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL
  );
  `)
  await db.run(sql`CREATE INDEX \`payload_preferences_key_idx\` ON \`payload_preferences\` (\`key\`);`)
  await db.run(sql`CREATE INDEX \`payload_preferences_updated_at_idx\` ON \`payload_preferences\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`payload_preferences_created_at_idx\` ON \`payload_preferences\` (\`created_at\`);`)
  await db.run(sql`CREATE TABLE \`payload_preferences_rels\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`order\` integer,
  	\`parent_id\` integer NOT NULL,
  	\`path\` text NOT NULL,
  	\`users_id\` integer,
  	FOREIGN KEY (\`parent_id\`) REFERENCES \`payload_preferences\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`users_id\`) REFERENCES \`users\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`payload_preferences_rels_order_idx\` ON \`payload_preferences_rels\` (\`order\`);`)
  await db.run(sql`CREATE INDEX \`payload_preferences_rels_parent_idx\` ON \`payload_preferences_rels\` (\`parent_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_preferences_rels_path_idx\` ON \`payload_preferences_rels\` (\`path\`);`)
  await db.run(sql`CREATE INDEX \`payload_preferences_rels_users_id_idx\` ON \`payload_preferences_rels\` (\`users_id\`);`)
  await db.run(sql`CREATE TABLE \`payload_migrations\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`name\` text,
  	\`batch\` numeric,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL
  );
  `)
  await db.run(sql`CREATE INDEX \`payload_migrations_updated_at_idx\` ON \`payload_migrations\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`payload_migrations_created_at_idx\` ON \`payload_migrations\` (\`created_at\`);`)
  await db.run(sql`CREATE TABLE \`home_page\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`heading\` text,
  	\`text\` text,
  	\`earthmoving_card\` text,
  	\`tracks_card\` text,
  	\`spreading_card\` text,
  	\`ponds_card\` text,
  	\`drainage_card\` text,
  	\`culverts_card\` text,
  	\`meta_title\` text,
  	\`meta_description\` text,
  	\`meta_image_id\` integer,
  	\`_status\` text DEFAULT 'draft',
  	\`updated_at\` text,
  	\`created_at\` text,
  	FOREIGN KEY (\`meta_image_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`CREATE INDEX \`home_page_meta_meta_image_idx\` ON \`home_page\` (\`meta_image_id\`);`)
  await db.run(sql`CREATE INDEX \`home_page__status_idx\` ON \`home_page\` (\`_status\`);`)
  await db.run(sql`CREATE TABLE \`home_page_rels\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`order\` integer,
  	\`parent_id\` integer NOT NULL,
  	\`path\` text NOT NULL,
  	\`media_id\` integer,
  	FOREIGN KEY (\`parent_id\`) REFERENCES \`home_page\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`media_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`home_page_rels_order_idx\` ON \`home_page_rels\` (\`order\`);`)
  await db.run(sql`CREATE INDEX \`home_page_rels_parent_idx\` ON \`home_page_rels\` (\`parent_id\`);`)
  await db.run(sql`CREATE INDEX \`home_page_rels_path_idx\` ON \`home_page_rels\` (\`path\`);`)
  await db.run(sql`CREATE INDEX \`home_page_rels_media_id_idx\` ON \`home_page_rels\` (\`media_id\`);`)
  await db.run(sql`CREATE TABLE \`_home_page_v\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`version_heading\` text,
  	\`version_text\` text,
  	\`version_earthmoving_card\` text,
  	\`version_tracks_card\` text,
  	\`version_spreading_card\` text,
  	\`version_ponds_card\` text,
  	\`version_drainage_card\` text,
  	\`version_culverts_card\` text,
  	\`version_meta_title\` text,
  	\`version_meta_description\` text,
  	\`version_meta_image_id\` integer,
  	\`version__status\` text DEFAULT 'draft',
  	\`version_updated_at\` text,
  	\`version_created_at\` text,
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`latest\` integer,
  	\`autosave\` integer,
  	FOREIGN KEY (\`version_meta_image_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`CREATE INDEX \`_home_page_v_version_meta_version_meta_image_idx\` ON \`_home_page_v\` (\`version_meta_image_id\`);`)
  await db.run(sql`CREATE INDEX \`_home_page_v_version_version__status_idx\` ON \`_home_page_v\` (\`version__status\`);`)
  await db.run(sql`CREATE INDEX \`_home_page_v_created_at_idx\` ON \`_home_page_v\` (\`created_at\`);`)
  await db.run(sql`CREATE INDEX \`_home_page_v_updated_at_idx\` ON \`_home_page_v\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`_home_page_v_latest_idx\` ON \`_home_page_v\` (\`latest\`);`)
  await db.run(sql`CREATE INDEX \`_home_page_v_autosave_idx\` ON \`_home_page_v\` (\`autosave\`);`)
  await db.run(sql`CREATE TABLE \`_home_page_v_rels\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`order\` integer,
  	\`parent_id\` integer NOT NULL,
  	\`path\` text NOT NULL,
  	\`media_id\` integer,
  	FOREIGN KEY (\`parent_id\`) REFERENCES \`_home_page_v\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`media_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`_home_page_v_rels_order_idx\` ON \`_home_page_v_rels\` (\`order\`);`)
  await db.run(sql`CREATE INDEX \`_home_page_v_rels_parent_idx\` ON \`_home_page_v_rels\` (\`parent_id\`);`)
  await db.run(sql`CREATE INDEX \`_home_page_v_rels_path_idx\` ON \`_home_page_v_rels\` (\`path\`);`)
  await db.run(sql`CREATE INDEX \`_home_page_v_rels_media_id_idx\` ON \`_home_page_v_rels\` (\`media_id\`);`)
  await db.run(sql`CREATE TABLE \`about_page\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`heading\` text,
  	\`text\` text,
  	\`team_photo_id\` integer,
  	\`team_caption\` text,
  	\`team_text\` text,
  	\`meta_title\` text,
  	\`meta_description\` text,
  	\`meta_image_id\` integer,
  	\`_status\` text DEFAULT 'draft',
  	\`updated_at\` text,
  	\`created_at\` text,
  	FOREIGN KEY (\`team_photo_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`meta_image_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`CREATE INDEX \`about_page_team_photo_idx\` ON \`about_page\` (\`team_photo_id\`);`)
  await db.run(sql`CREATE INDEX \`about_page_meta_meta_image_idx\` ON \`about_page\` (\`meta_image_id\`);`)
  await db.run(sql`CREATE INDEX \`about_page__status_idx\` ON \`about_page\` (\`_status\`);`)
  await db.run(sql`CREATE TABLE \`_about_page_v\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`version_heading\` text,
  	\`version_text\` text,
  	\`version_team_photo_id\` integer,
  	\`version_team_caption\` text,
  	\`version_team_text\` text,
  	\`version_meta_title\` text,
  	\`version_meta_description\` text,
  	\`version_meta_image_id\` integer,
  	\`version__status\` text DEFAULT 'draft',
  	\`version_updated_at\` text,
  	\`version_created_at\` text,
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`latest\` integer,
  	\`autosave\` integer,
  	FOREIGN KEY (\`version_team_photo_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`version_meta_image_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`CREATE INDEX \`_about_page_v_version_version_team_photo_idx\` ON \`_about_page_v\` (\`version_team_photo_id\`);`)
  await db.run(sql`CREATE INDEX \`_about_page_v_version_meta_version_meta_image_idx\` ON \`_about_page_v\` (\`version_meta_image_id\`);`)
  await db.run(sql`CREATE INDEX \`_about_page_v_version_version__status_idx\` ON \`_about_page_v\` (\`version__status\`);`)
  await db.run(sql`CREATE INDEX \`_about_page_v_created_at_idx\` ON \`_about_page_v\` (\`created_at\`);`)
  await db.run(sql`CREATE INDEX \`_about_page_v_updated_at_idx\` ON \`_about_page_v\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`_about_page_v_latest_idx\` ON \`_about_page_v\` (\`latest\`);`)
  await db.run(sql`CREATE INDEX \`_about_page_v_autosave_idx\` ON \`_about_page_v\` (\`autosave\`);`)
  await db.run(sql`CREATE TABLE \`services_page\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`heading\` text,
  	\`text\` text,
  	\`closing\` text,
  	\`meta_title\` text,
  	\`meta_description\` text,
  	\`meta_image_id\` integer,
  	\`_status\` text DEFAULT 'draft',
  	\`updated_at\` text,
  	\`created_at\` text,
  	FOREIGN KEY (\`meta_image_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`CREATE INDEX \`services_page_meta_meta_image_idx\` ON \`services_page\` (\`meta_image_id\`);`)
  await db.run(sql`CREATE INDEX \`services_page__status_idx\` ON \`services_page\` (\`_status\`);`)
  await db.run(sql`CREATE TABLE \`_services_page_v\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`version_heading\` text,
  	\`version_text\` text,
  	\`version_closing\` text,
  	\`version_meta_title\` text,
  	\`version_meta_description\` text,
  	\`version_meta_image_id\` integer,
  	\`version__status\` text DEFAULT 'draft',
  	\`version_updated_at\` text,
  	\`version_created_at\` text,
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`latest\` integer,
  	\`autosave\` integer,
  	FOREIGN KEY (\`version_meta_image_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`CREATE INDEX \`_services_page_v_version_meta_version_meta_image_idx\` ON \`_services_page_v\` (\`version_meta_image_id\`);`)
  await db.run(sql`CREATE INDEX \`_services_page_v_version_version__status_idx\` ON \`_services_page_v\` (\`version__status\`);`)
  await db.run(sql`CREATE INDEX \`_services_page_v_created_at_idx\` ON \`_services_page_v\` (\`created_at\`);`)
  await db.run(sql`CREATE INDEX \`_services_page_v_updated_at_idx\` ON \`_services_page_v\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`_services_page_v_latest_idx\` ON \`_services_page_v\` (\`latest\`);`)
  await db.run(sql`CREATE INDEX \`_services_page_v_autosave_idx\` ON \`_services_page_v\` (\`autosave\`);`)
  await db.run(sql`CREATE TABLE \`hire_page_machines\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`name\` text,
  	\`note\` text,
  	\`photo_id\` integer,
  	FOREIGN KEY (\`photo_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`hire_page\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`hire_page_machines_order_idx\` ON \`hire_page_machines\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`hire_page_machines_parent_id_idx\` ON \`hire_page_machines\` (\`_parent_id\`);`)
  await db.run(sql`CREATE INDEX \`hire_page_machines_photo_idx\` ON \`hire_page_machines\` (\`photo_id\`);`)
  await db.run(sql`CREATE TABLE \`hire_page\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`heading\` text,
  	\`text\` text,
  	\`meta_title\` text,
  	\`meta_description\` text,
  	\`meta_image_id\` integer,
  	\`_status\` text DEFAULT 'draft',
  	\`updated_at\` text,
  	\`created_at\` text,
  	FOREIGN KEY (\`meta_image_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`CREATE INDEX \`hire_page_meta_meta_image_idx\` ON \`hire_page\` (\`meta_image_id\`);`)
  await db.run(sql`CREATE INDEX \`hire_page__status_idx\` ON \`hire_page\` (\`_status\`);`)
  await db.run(sql`CREATE TABLE \`_hire_page_v_version_machines\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`name\` text,
  	\`note\` text,
  	\`photo_id\` integer,
  	\`_uuid\` text,
  	FOREIGN KEY (\`photo_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`_hire_page_v\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`_hire_page_v_version_machines_order_idx\` ON \`_hire_page_v_version_machines\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`_hire_page_v_version_machines_parent_id_idx\` ON \`_hire_page_v_version_machines\` (\`_parent_id\`);`)
  await db.run(sql`CREATE INDEX \`_hire_page_v_version_machines_photo_idx\` ON \`_hire_page_v_version_machines\` (\`photo_id\`);`)
  await db.run(sql`CREATE TABLE \`_hire_page_v\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`version_heading\` text,
  	\`version_text\` text,
  	\`version_meta_title\` text,
  	\`version_meta_description\` text,
  	\`version_meta_image_id\` integer,
  	\`version__status\` text DEFAULT 'draft',
  	\`version_updated_at\` text,
  	\`version_created_at\` text,
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`latest\` integer,
  	\`autosave\` integer,
  	FOREIGN KEY (\`version_meta_image_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`CREATE INDEX \`_hire_page_v_version_meta_version_meta_image_idx\` ON \`_hire_page_v\` (\`version_meta_image_id\`);`)
  await db.run(sql`CREATE INDEX \`_hire_page_v_version_version__status_idx\` ON \`_hire_page_v\` (\`version__status\`);`)
  await db.run(sql`CREATE INDEX \`_hire_page_v_created_at_idx\` ON \`_hire_page_v\` (\`created_at\`);`)
  await db.run(sql`CREATE INDEX \`_hire_page_v_updated_at_idx\` ON \`_hire_page_v\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`_hire_page_v_latest_idx\` ON \`_hire_page_v\` (\`latest\`);`)
  await db.run(sql`CREATE INDEX \`_hire_page_v_autosave_idx\` ON \`_hire_page_v\` (\`autosave\`);`)
  await db.run(sql`CREATE TABLE \`earthmoving_page\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`heading\` text,
  	\`text\` text,
  	\`meta_title\` text,
  	\`meta_description\` text,
  	\`meta_image_id\` integer,
  	\`_status\` text DEFAULT 'draft',
  	\`updated_at\` text,
  	\`created_at\` text,
  	FOREIGN KEY (\`meta_image_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`CREATE INDEX \`earthmoving_page_meta_meta_image_idx\` ON \`earthmoving_page\` (\`meta_image_id\`);`)
  await db.run(sql`CREATE INDEX \`earthmoving_page__status_idx\` ON \`earthmoving_page\` (\`_status\`);`)
  await db.run(sql`CREATE TABLE \`earthmoving_page_rels\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`order\` integer,
  	\`parent_id\` integer NOT NULL,
  	\`path\` text NOT NULL,
  	\`media_id\` integer,
  	FOREIGN KEY (\`parent_id\`) REFERENCES \`earthmoving_page\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`media_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`earthmoving_page_rels_order_idx\` ON \`earthmoving_page_rels\` (\`order\`);`)
  await db.run(sql`CREATE INDEX \`earthmoving_page_rels_parent_idx\` ON \`earthmoving_page_rels\` (\`parent_id\`);`)
  await db.run(sql`CREATE INDEX \`earthmoving_page_rels_path_idx\` ON \`earthmoving_page_rels\` (\`path\`);`)
  await db.run(sql`CREATE INDEX \`earthmoving_page_rels_media_id_idx\` ON \`earthmoving_page_rels\` (\`media_id\`);`)
  await db.run(sql`CREATE TABLE \`_earthmoving_page_v\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`version_heading\` text,
  	\`version_text\` text,
  	\`version_meta_title\` text,
  	\`version_meta_description\` text,
  	\`version_meta_image_id\` integer,
  	\`version__status\` text DEFAULT 'draft',
  	\`version_updated_at\` text,
  	\`version_created_at\` text,
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`latest\` integer,
  	\`autosave\` integer,
  	FOREIGN KEY (\`version_meta_image_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`CREATE INDEX \`_earthmoving_page_v_version_meta_version_meta_image_idx\` ON \`_earthmoving_page_v\` (\`version_meta_image_id\`);`)
  await db.run(sql`CREATE INDEX \`_earthmoving_page_v_version_version__status_idx\` ON \`_earthmoving_page_v\` (\`version__status\`);`)
  await db.run(sql`CREATE INDEX \`_earthmoving_page_v_created_at_idx\` ON \`_earthmoving_page_v\` (\`created_at\`);`)
  await db.run(sql`CREATE INDEX \`_earthmoving_page_v_updated_at_idx\` ON \`_earthmoving_page_v\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`_earthmoving_page_v_latest_idx\` ON \`_earthmoving_page_v\` (\`latest\`);`)
  await db.run(sql`CREATE INDEX \`_earthmoving_page_v_autosave_idx\` ON \`_earthmoving_page_v\` (\`autosave\`);`)
  await db.run(sql`CREATE TABLE \`_earthmoving_page_v_rels\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`order\` integer,
  	\`parent_id\` integer NOT NULL,
  	\`path\` text NOT NULL,
  	\`media_id\` integer,
  	FOREIGN KEY (\`parent_id\`) REFERENCES \`_earthmoving_page_v\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`media_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`_earthmoving_page_v_rels_order_idx\` ON \`_earthmoving_page_v_rels\` (\`order\`);`)
  await db.run(sql`CREATE INDEX \`_earthmoving_page_v_rels_parent_idx\` ON \`_earthmoving_page_v_rels\` (\`parent_id\`);`)
  await db.run(sql`CREATE INDEX \`_earthmoving_page_v_rels_path_idx\` ON \`_earthmoving_page_v_rels\` (\`path\`);`)
  await db.run(sql`CREATE INDEX \`_earthmoving_page_v_rels_media_id_idx\` ON \`_earthmoving_page_v_rels\` (\`media_id\`);`)
  await db.run(sql`CREATE TABLE \`laser_grader_page\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`heading\` text,
  	\`text\` text,
  	\`hire_note\` text,
  	\`meta_title\` text,
  	\`meta_description\` text,
  	\`meta_image_id\` integer,
  	\`_status\` text DEFAULT 'draft',
  	\`updated_at\` text,
  	\`created_at\` text,
  	FOREIGN KEY (\`meta_image_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`CREATE INDEX \`laser_grader_page_meta_meta_image_idx\` ON \`laser_grader_page\` (\`meta_image_id\`);`)
  await db.run(sql`CREATE INDEX \`laser_grader_page__status_idx\` ON \`laser_grader_page\` (\`_status\`);`)
  await db.run(sql`CREATE TABLE \`_laser_grader_page_v\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`version_heading\` text,
  	\`version_text\` text,
  	\`version_hire_note\` text,
  	\`version_meta_title\` text,
  	\`version_meta_description\` text,
  	\`version_meta_image_id\` integer,
  	\`version__status\` text DEFAULT 'draft',
  	\`version_updated_at\` text,
  	\`version_created_at\` text,
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`latest\` integer,
  	\`autosave\` integer,
  	FOREIGN KEY (\`version_meta_image_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`CREATE INDEX \`_laser_grader_page_v_version_meta_version_meta_image_idx\` ON \`_laser_grader_page_v\` (\`version_meta_image_id\`);`)
  await db.run(sql`CREATE INDEX \`_laser_grader_page_v_version_version__status_idx\` ON \`_laser_grader_page_v\` (\`version__status\`);`)
  await db.run(sql`CREATE INDEX \`_laser_grader_page_v_created_at_idx\` ON \`_laser_grader_page_v\` (\`created_at\`);`)
  await db.run(sql`CREATE INDEX \`_laser_grader_page_v_updated_at_idx\` ON \`_laser_grader_page_v\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`_laser_grader_page_v_latest_idx\` ON \`_laser_grader_page_v\` (\`latest\`);`)
  await db.run(sql`CREATE INDEX \`_laser_grader_page_v_autosave_idx\` ON \`_laser_grader_page_v\` (\`autosave\`);`)
  await db.run(sql`CREATE TABLE \`effluent_spreading_page\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`heading\` text,
  	\`text\` text,
  	\`meta_title\` text,
  	\`meta_description\` text,
  	\`meta_image_id\` integer,
  	\`_status\` text DEFAULT 'draft',
  	\`updated_at\` text,
  	\`created_at\` text,
  	FOREIGN KEY (\`meta_image_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`CREATE INDEX \`effluent_spreading_page_meta_meta_image_idx\` ON \`effluent_spreading_page\` (\`meta_image_id\`);`)
  await db.run(sql`CREATE INDEX \`effluent_spreading_page__status_idx\` ON \`effluent_spreading_page\` (\`_status\`);`)
  await db.run(sql`CREATE TABLE \`_effluent_spreading_page_v\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`version_heading\` text,
  	\`version_text\` text,
  	\`version_meta_title\` text,
  	\`version_meta_description\` text,
  	\`version_meta_image_id\` integer,
  	\`version__status\` text DEFAULT 'draft',
  	\`version_updated_at\` text,
  	\`version_created_at\` text,
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`latest\` integer,
  	\`autosave\` integer,
  	FOREIGN KEY (\`version_meta_image_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`CREATE INDEX \`_effluent_spreading_page_v_version_meta_version_meta_ima_idx\` ON \`_effluent_spreading_page_v\` (\`version_meta_image_id\`);`)
  await db.run(sql`CREATE INDEX \`_effluent_spreading_page_v_version_version__status_idx\` ON \`_effluent_spreading_page_v\` (\`version__status\`);`)
  await db.run(sql`CREATE INDEX \`_effluent_spreading_page_v_created_at_idx\` ON \`_effluent_spreading_page_v\` (\`created_at\`);`)
  await db.run(sql`CREATE INDEX \`_effluent_spreading_page_v_updated_at_idx\` ON \`_effluent_spreading_page_v\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`_effluent_spreading_page_v_latest_idx\` ON \`_effluent_spreading_page_v\` (\`latest\`);`)
  await db.run(sql`CREATE INDEX \`_effluent_spreading_page_v_autosave_idx\` ON \`_effluent_spreading_page_v\` (\`autosave\`);`)
  await db.run(sql`CREATE TABLE \`effluent_ponds_page\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`heading\` text,
  	\`text\` text,
  	\`meta_title\` text,
  	\`meta_description\` text,
  	\`meta_image_id\` integer,
  	\`_status\` text DEFAULT 'draft',
  	\`updated_at\` text,
  	\`created_at\` text,
  	FOREIGN KEY (\`meta_image_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`CREATE INDEX \`effluent_ponds_page_meta_meta_image_idx\` ON \`effluent_ponds_page\` (\`meta_image_id\`);`)
  await db.run(sql`CREATE INDEX \`effluent_ponds_page__status_idx\` ON \`effluent_ponds_page\` (\`_status\`);`)
  await db.run(sql`CREATE TABLE \`effluent_ponds_page_rels\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`order\` integer,
  	\`parent_id\` integer NOT NULL,
  	\`path\` text NOT NULL,
  	\`media_id\` integer,
  	FOREIGN KEY (\`parent_id\`) REFERENCES \`effluent_ponds_page\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`media_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`effluent_ponds_page_rels_order_idx\` ON \`effluent_ponds_page_rels\` (\`order\`);`)
  await db.run(sql`CREATE INDEX \`effluent_ponds_page_rels_parent_idx\` ON \`effluent_ponds_page_rels\` (\`parent_id\`);`)
  await db.run(sql`CREATE INDEX \`effluent_ponds_page_rels_path_idx\` ON \`effluent_ponds_page_rels\` (\`path\`);`)
  await db.run(sql`CREATE INDEX \`effluent_ponds_page_rels_media_id_idx\` ON \`effluent_ponds_page_rels\` (\`media_id\`);`)
  await db.run(sql`CREATE TABLE \`_effluent_ponds_page_v\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`version_heading\` text,
  	\`version_text\` text,
  	\`version_meta_title\` text,
  	\`version_meta_description\` text,
  	\`version_meta_image_id\` integer,
  	\`version__status\` text DEFAULT 'draft',
  	\`version_updated_at\` text,
  	\`version_created_at\` text,
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`latest\` integer,
  	\`autosave\` integer,
  	FOREIGN KEY (\`version_meta_image_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`CREATE INDEX \`_effluent_ponds_page_v_version_meta_version_meta_image_idx\` ON \`_effluent_ponds_page_v\` (\`version_meta_image_id\`);`)
  await db.run(sql`CREATE INDEX \`_effluent_ponds_page_v_version_version__status_idx\` ON \`_effluent_ponds_page_v\` (\`version__status\`);`)
  await db.run(sql`CREATE INDEX \`_effluent_ponds_page_v_created_at_idx\` ON \`_effluent_ponds_page_v\` (\`created_at\`);`)
  await db.run(sql`CREATE INDEX \`_effluent_ponds_page_v_updated_at_idx\` ON \`_effluent_ponds_page_v\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`_effluent_ponds_page_v_latest_idx\` ON \`_effluent_ponds_page_v\` (\`latest\`);`)
  await db.run(sql`CREATE INDEX \`_effluent_ponds_page_v_autosave_idx\` ON \`_effluent_ponds_page_v\` (\`autosave\`);`)
  await db.run(sql`CREATE TABLE \`_effluent_ponds_page_v_rels\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`order\` integer,
  	\`parent_id\` integer NOT NULL,
  	\`path\` text NOT NULL,
  	\`media_id\` integer,
  	FOREIGN KEY (\`parent_id\`) REFERENCES \`_effluent_ponds_page_v\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`media_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`_effluent_ponds_page_v_rels_order_idx\` ON \`_effluent_ponds_page_v_rels\` (\`order\`);`)
  await db.run(sql`CREATE INDEX \`_effluent_ponds_page_v_rels_parent_idx\` ON \`_effluent_ponds_page_v_rels\` (\`parent_id\`);`)
  await db.run(sql`CREATE INDEX \`_effluent_ponds_page_v_rels_path_idx\` ON \`_effluent_ponds_page_v_rels\` (\`path\`);`)
  await db.run(sql`CREATE INDEX \`_effluent_ponds_page_v_rels_media_id_idx\` ON \`_effluent_ponds_page_v_rels\` (\`media_id\`);`)
  await db.run(sql`CREATE TABLE \`culverts_page\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`heading\` text,
  	\`text\` text,
  	\`meta_title\` text,
  	\`meta_description\` text,
  	\`meta_image_id\` integer,
  	\`_status\` text DEFAULT 'draft',
  	\`updated_at\` text,
  	\`created_at\` text,
  	FOREIGN KEY (\`meta_image_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`CREATE INDEX \`culverts_page_meta_meta_image_idx\` ON \`culverts_page\` (\`meta_image_id\`);`)
  await db.run(sql`CREATE INDEX \`culverts_page__status_idx\` ON \`culverts_page\` (\`_status\`);`)
  await db.run(sql`CREATE TABLE \`culverts_page_rels\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`order\` integer,
  	\`parent_id\` integer NOT NULL,
  	\`path\` text NOT NULL,
  	\`media_id\` integer,
  	FOREIGN KEY (\`parent_id\`) REFERENCES \`culverts_page\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`media_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`culverts_page_rels_order_idx\` ON \`culverts_page_rels\` (\`order\`);`)
  await db.run(sql`CREATE INDEX \`culverts_page_rels_parent_idx\` ON \`culverts_page_rels\` (\`parent_id\`);`)
  await db.run(sql`CREATE INDEX \`culverts_page_rels_path_idx\` ON \`culverts_page_rels\` (\`path\`);`)
  await db.run(sql`CREATE INDEX \`culverts_page_rels_media_id_idx\` ON \`culverts_page_rels\` (\`media_id\`);`)
  await db.run(sql`CREATE TABLE \`_culverts_page_v\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`version_heading\` text,
  	\`version_text\` text,
  	\`version_meta_title\` text,
  	\`version_meta_description\` text,
  	\`version_meta_image_id\` integer,
  	\`version__status\` text DEFAULT 'draft',
  	\`version_updated_at\` text,
  	\`version_created_at\` text,
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`latest\` integer,
  	\`autosave\` integer,
  	FOREIGN KEY (\`version_meta_image_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`CREATE INDEX \`_culverts_page_v_version_meta_version_meta_image_idx\` ON \`_culverts_page_v\` (\`version_meta_image_id\`);`)
  await db.run(sql`CREATE INDEX \`_culverts_page_v_version_version__status_idx\` ON \`_culverts_page_v\` (\`version__status\`);`)
  await db.run(sql`CREATE INDEX \`_culverts_page_v_created_at_idx\` ON \`_culverts_page_v\` (\`created_at\`);`)
  await db.run(sql`CREATE INDEX \`_culverts_page_v_updated_at_idx\` ON \`_culverts_page_v\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`_culverts_page_v_latest_idx\` ON \`_culverts_page_v\` (\`latest\`);`)
  await db.run(sql`CREATE INDEX \`_culverts_page_v_autosave_idx\` ON \`_culverts_page_v\` (\`autosave\`);`)
  await db.run(sql`CREATE TABLE \`_culverts_page_v_rels\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`order\` integer,
  	\`parent_id\` integer NOT NULL,
  	\`path\` text NOT NULL,
  	\`media_id\` integer,
  	FOREIGN KEY (\`parent_id\`) REFERENCES \`_culverts_page_v\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`media_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`_culverts_page_v_rels_order_idx\` ON \`_culverts_page_v_rels\` (\`order\`);`)
  await db.run(sql`CREATE INDEX \`_culverts_page_v_rels_parent_idx\` ON \`_culverts_page_v_rels\` (\`parent_id\`);`)
  await db.run(sql`CREATE INDEX \`_culverts_page_v_rels_path_idx\` ON \`_culverts_page_v_rels\` (\`path\`);`)
  await db.run(sql`CREATE INDEX \`_culverts_page_v_rels_media_id_idx\` ON \`_culverts_page_v_rels\` (\`media_id\`);`)
  await db.run(sql`CREATE TABLE \`laser_drainage_page\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`heading\` text,
  	\`text\` text,
  	\`meta_title\` text,
  	\`meta_description\` text,
  	\`meta_image_id\` integer,
  	\`_status\` text DEFAULT 'draft',
  	\`updated_at\` text,
  	\`created_at\` text,
  	FOREIGN KEY (\`meta_image_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`CREATE INDEX \`laser_drainage_page_meta_meta_image_idx\` ON \`laser_drainage_page\` (\`meta_image_id\`);`)
  await db.run(sql`CREATE INDEX \`laser_drainage_page__status_idx\` ON \`laser_drainage_page\` (\`_status\`);`)
  await db.run(sql`CREATE TABLE \`laser_drainage_page_rels\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`order\` integer,
  	\`parent_id\` integer NOT NULL,
  	\`path\` text NOT NULL,
  	\`media_id\` integer,
  	FOREIGN KEY (\`parent_id\`) REFERENCES \`laser_drainage_page\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`media_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`laser_drainage_page_rels_order_idx\` ON \`laser_drainage_page_rels\` (\`order\`);`)
  await db.run(sql`CREATE INDEX \`laser_drainage_page_rels_parent_idx\` ON \`laser_drainage_page_rels\` (\`parent_id\`);`)
  await db.run(sql`CREATE INDEX \`laser_drainage_page_rels_path_idx\` ON \`laser_drainage_page_rels\` (\`path\`);`)
  await db.run(sql`CREATE INDEX \`laser_drainage_page_rels_media_id_idx\` ON \`laser_drainage_page_rels\` (\`media_id\`);`)
  await db.run(sql`CREATE TABLE \`_laser_drainage_page_v\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`version_heading\` text,
  	\`version_text\` text,
  	\`version_meta_title\` text,
  	\`version_meta_description\` text,
  	\`version_meta_image_id\` integer,
  	\`version__status\` text DEFAULT 'draft',
  	\`version_updated_at\` text,
  	\`version_created_at\` text,
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`latest\` integer,
  	\`autosave\` integer,
  	FOREIGN KEY (\`version_meta_image_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`CREATE INDEX \`_laser_drainage_page_v_version_meta_version_meta_image_idx\` ON \`_laser_drainage_page_v\` (\`version_meta_image_id\`);`)
  await db.run(sql`CREATE INDEX \`_laser_drainage_page_v_version_version__status_idx\` ON \`_laser_drainage_page_v\` (\`version__status\`);`)
  await db.run(sql`CREATE INDEX \`_laser_drainage_page_v_created_at_idx\` ON \`_laser_drainage_page_v\` (\`created_at\`);`)
  await db.run(sql`CREATE INDEX \`_laser_drainage_page_v_updated_at_idx\` ON \`_laser_drainage_page_v\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`_laser_drainage_page_v_latest_idx\` ON \`_laser_drainage_page_v\` (\`latest\`);`)
  await db.run(sql`CREATE INDEX \`_laser_drainage_page_v_autosave_idx\` ON \`_laser_drainage_page_v\` (\`autosave\`);`)
  await db.run(sql`CREATE TABLE \`_laser_drainage_page_v_rels\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`order\` integer,
  	\`parent_id\` integer NOT NULL,
  	\`path\` text NOT NULL,
  	\`media_id\` integer,
  	FOREIGN KEY (\`parent_id\`) REFERENCES \`_laser_drainage_page_v\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`media_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`_laser_drainage_page_v_rels_order_idx\` ON \`_laser_drainage_page_v_rels\` (\`order\`);`)
  await db.run(sql`CREATE INDEX \`_laser_drainage_page_v_rels_parent_idx\` ON \`_laser_drainage_page_v_rels\` (\`parent_id\`);`)
  await db.run(sql`CREATE INDEX \`_laser_drainage_page_v_rels_path_idx\` ON \`_laser_drainage_page_v_rels\` (\`path\`);`)
  await db.run(sql`CREATE INDEX \`_laser_drainage_page_v_rels_media_id_idx\` ON \`_laser_drainage_page_v_rels\` (\`media_id\`);`)
  await db.run(sql`CREATE TABLE \`track_repairs_page\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`heading\` text,
  	\`text\` text,
  	\`meta_title\` text,
  	\`meta_description\` text,
  	\`meta_image_id\` integer,
  	\`_status\` text DEFAULT 'draft',
  	\`updated_at\` text,
  	\`created_at\` text,
  	FOREIGN KEY (\`meta_image_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`CREATE INDEX \`track_repairs_page_meta_meta_image_idx\` ON \`track_repairs_page\` (\`meta_image_id\`);`)
  await db.run(sql`CREATE INDEX \`track_repairs_page__status_idx\` ON \`track_repairs_page\` (\`_status\`);`)
  await db.run(sql`CREATE TABLE \`_track_repairs_page_v\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`version_heading\` text,
  	\`version_text\` text,
  	\`version_meta_title\` text,
  	\`version_meta_description\` text,
  	\`version_meta_image_id\` integer,
  	\`version__status\` text DEFAULT 'draft',
  	\`version_updated_at\` text,
  	\`version_created_at\` text,
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`latest\` integer,
  	\`autosave\` integer,
  	FOREIGN KEY (\`version_meta_image_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`CREATE INDEX \`_track_repairs_page_v_version_meta_version_meta_image_idx\` ON \`_track_repairs_page_v\` (\`version_meta_image_id\`);`)
  await db.run(sql`CREATE INDEX \`_track_repairs_page_v_version_version__status_idx\` ON \`_track_repairs_page_v\` (\`version__status\`);`)
  await db.run(sql`CREATE INDEX \`_track_repairs_page_v_created_at_idx\` ON \`_track_repairs_page_v\` (\`created_at\`);`)
  await db.run(sql`CREATE INDEX \`_track_repairs_page_v_updated_at_idx\` ON \`_track_repairs_page_v\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`_track_repairs_page_v_latest_idx\` ON \`_track_repairs_page_v\` (\`latest\`);`)
  await db.run(sql`CREATE INDEX \`_track_repairs_page_v_autosave_idx\` ON \`_track_repairs_page_v\` (\`autosave\`);`)
  await db.run(sql`CREATE TABLE \`site_settings_social_links\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`platform\` text,
  	\`url\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`site_settings\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`site_settings_social_links_order_idx\` ON \`site_settings_social_links\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`site_settings_social_links_parent_id_idx\` ON \`site_settings_social_links\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`site_settings\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`business_name\` text,
  	\`tagline\` text,
  	\`phone\` text,
  	\`email\` text,
  	\`address\` text,
  	\`hours\` text,
  	\`default_share_image_id\` integer,
  	\`_status\` text DEFAULT 'draft',
  	\`updated_at\` text,
  	\`created_at\` text,
  	FOREIGN KEY (\`default_share_image_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`CREATE INDEX \`site_settings_default_share_image_idx\` ON \`site_settings\` (\`default_share_image_id\`);`)
  await db.run(sql`CREATE INDEX \`site_settings__status_idx\` ON \`site_settings\` (\`_status\`);`)
  await db.run(sql`CREATE TABLE \`_site_settings_v_version_social_links\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`platform\` text,
  	\`url\` text,
  	\`_uuid\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`_site_settings_v\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`_site_settings_v_version_social_links_order_idx\` ON \`_site_settings_v_version_social_links\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`_site_settings_v_version_social_links_parent_id_idx\` ON \`_site_settings_v_version_social_links\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`_site_settings_v\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`version_business_name\` text,
  	\`version_tagline\` text,
  	\`version_phone\` text,
  	\`version_email\` text,
  	\`version_address\` text,
  	\`version_hours\` text,
  	\`version_default_share_image_id\` integer,
  	\`version__status\` text DEFAULT 'draft',
  	\`version_updated_at\` text,
  	\`version_created_at\` text,
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`latest\` integer,
  	\`autosave\` integer,
  	FOREIGN KEY (\`version_default_share_image_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`CREATE INDEX \`_site_settings_v_version_version_default_share_image_idx\` ON \`_site_settings_v\` (\`version_default_share_image_id\`);`)
  await db.run(sql`CREATE INDEX \`_site_settings_v_version_version__status_idx\` ON \`_site_settings_v\` (\`version__status\`);`)
  await db.run(sql`CREATE INDEX \`_site_settings_v_created_at_idx\` ON \`_site_settings_v\` (\`created_at\`);`)
  await db.run(sql`CREATE INDEX \`_site_settings_v_updated_at_idx\` ON \`_site_settings_v\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`_site_settings_v_latest_idx\` ON \`_site_settings_v\` (\`latest\`);`)
  await db.run(sql`CREATE INDEX \`_site_settings_v_autosave_idx\` ON \`_site_settings_v\` (\`autosave\`);`)
  await db.run(sql`CREATE TABLE \`cms_access\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`editing\` integer DEFAULT true,
  	\`updated_at\` text,
  	\`created_at\` text
  );
  `)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.run(sql`DROP TABLE \`media\`;`)
  await db.run(sql`DROP TABLE \`messages\`;`)
  await db.run(sql`DROP TABLE \`users_sessions\`;`)
  await db.run(sql`DROP TABLE \`users\`;`)
  await db.run(sql`DROP TABLE \`payload_kv\`;`)
  await db.run(sql`DROP TABLE \`payload_locked_documents\`;`)
  await db.run(sql`DROP TABLE \`payload_locked_documents_rels\`;`)
  await db.run(sql`DROP TABLE \`payload_preferences\`;`)
  await db.run(sql`DROP TABLE \`payload_preferences_rels\`;`)
  await db.run(sql`DROP TABLE \`payload_migrations\`;`)
  await db.run(sql`DROP TABLE \`home_page\`;`)
  await db.run(sql`DROP TABLE \`home_page_rels\`;`)
  await db.run(sql`DROP TABLE \`_home_page_v\`;`)
  await db.run(sql`DROP TABLE \`_home_page_v_rels\`;`)
  await db.run(sql`DROP TABLE \`about_page\`;`)
  await db.run(sql`DROP TABLE \`_about_page_v\`;`)
  await db.run(sql`DROP TABLE \`services_page\`;`)
  await db.run(sql`DROP TABLE \`_services_page_v\`;`)
  await db.run(sql`DROP TABLE \`hire_page_machines\`;`)
  await db.run(sql`DROP TABLE \`hire_page\`;`)
  await db.run(sql`DROP TABLE \`_hire_page_v_version_machines\`;`)
  await db.run(sql`DROP TABLE \`_hire_page_v\`;`)
  await db.run(sql`DROP TABLE \`earthmoving_page\`;`)
  await db.run(sql`DROP TABLE \`earthmoving_page_rels\`;`)
  await db.run(sql`DROP TABLE \`_earthmoving_page_v\`;`)
  await db.run(sql`DROP TABLE \`_earthmoving_page_v_rels\`;`)
  await db.run(sql`DROP TABLE \`laser_grader_page\`;`)
  await db.run(sql`DROP TABLE \`_laser_grader_page_v\`;`)
  await db.run(sql`DROP TABLE \`effluent_spreading_page\`;`)
  await db.run(sql`DROP TABLE \`_effluent_spreading_page_v\`;`)
  await db.run(sql`DROP TABLE \`effluent_ponds_page\`;`)
  await db.run(sql`DROP TABLE \`effluent_ponds_page_rels\`;`)
  await db.run(sql`DROP TABLE \`_effluent_ponds_page_v\`;`)
  await db.run(sql`DROP TABLE \`_effluent_ponds_page_v_rels\`;`)
  await db.run(sql`DROP TABLE \`culverts_page\`;`)
  await db.run(sql`DROP TABLE \`culverts_page_rels\`;`)
  await db.run(sql`DROP TABLE \`_culverts_page_v\`;`)
  await db.run(sql`DROP TABLE \`_culverts_page_v_rels\`;`)
  await db.run(sql`DROP TABLE \`laser_drainage_page\`;`)
  await db.run(sql`DROP TABLE \`laser_drainage_page_rels\`;`)
  await db.run(sql`DROP TABLE \`_laser_drainage_page_v\`;`)
  await db.run(sql`DROP TABLE \`_laser_drainage_page_v_rels\`;`)
  await db.run(sql`DROP TABLE \`track_repairs_page\`;`)
  await db.run(sql`DROP TABLE \`_track_repairs_page_v\`;`)
  await db.run(sql`DROP TABLE \`site_settings_social_links\`;`)
  await db.run(sql`DROP TABLE \`site_settings\`;`)
  await db.run(sql`DROP TABLE \`_site_settings_v_version_social_links\`;`)
  await db.run(sql`DROP TABLE \`_site_settings_v\`;`)
  await db.run(sql`DROP TABLE \`cms_access\`;`)
}
