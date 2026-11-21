import { authTables } from "@convex-dev/auth/server";
import { defineSchema, defineTable } from "convex/server";
import { Infer, v } from "convex/values";

// default user roles. can add / remove based on the project as needed
export const ROLES = {
  ADMIN: "admin",
  USER: "user",
  MEMBER: "member",
} as const;

export const roleValidator = v.union(
  v.literal(ROLES.ADMIN),
  v.literal(ROLES.USER),
  v.literal(ROLES.MEMBER),
);
export type Role = Infer<typeof roleValidator>;

const schema = defineSchema(
  {
    // default auth tables using convex auth.
    ...authTables, // do not remove or modify

    // the users table is the default users table that is brought in by the authTables
    users: defineTable({
      name: v.optional(v.string()), // name of the user. do not remove
      image: v.optional(v.string()), // image of the user. do not remove
      email: v.optional(v.string()), // email of the user. do not remove
      emailVerificationTime: v.optional(v.number()), // email verification time. do not remove
      isAnonymous: v.optional(v.boolean()), // is the user anonymous. do not remove

      role: v.optional(roleValidator), // role of the user. do not remove
    }).index("email", ["email"]), // index for the email. do not remove or modify

    // Cached GitHub profile reports (public API data, short-lived).
    githubProfiles: defineTable({
      login: v.string(),
      payload: v.string(),
      fetchedAt: v.number(),
    }).index("by_login", ["login"]),

    // A signed-in user's shortlist of graded profiles.
    honors: defineTable({
      userId: v.id("users"),
      login: v.string(),
      name: v.optional(v.string()),
      avatarUrl: v.optional(v.string()),
      score: v.number(),
      grade: v.string(),
      followers: v.number(),
      stars: v.number(),
      topLanguage: v.optional(v.string()),
      note: v.optional(v.string()),
      addedAt: v.number(),
    })
      .index("by_user", ["userId"])
      .index("by_user_login", ["userId", "login"]),
  },
  {
    schemaValidation: false,
  },
);

export default schema;
