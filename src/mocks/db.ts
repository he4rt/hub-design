import type { EventPlace } from '@/lib/events'
import { createStore, useStore } from '@/lib/store'
import { withCompleteness } from './profile-completeness'
import { REPOSITORIES } from './repositories'
import { showcaseSeed } from './showcase-seed'
import { squadsSeed } from './squads-seed'
import type { Crest } from '@/lib/squad-crest'

/** Providers that sign a member in. */
export type SocialProvider = 'discord' | 'github' | 'google'

/** Accounts a member can link in the settings; LinkedIn links but does not sign in. */
export type LinkedProvider = SocialProvider | 'linkedin'

/** Community product where the shared He4rt account was created. */
export type AccountOrigin = 'hub' | 'basement' | 'job-finder'

export type Area = 'front-end' | 'back-end' | 'full-stack' | 'mobile' | 'qa' | 'devops' | 'data-ai' | 'cybersec'

export type StartingPoint = 'beginner' | 'junior' | 'mid' | 'senior'

export type Objective = 'learn' | 'get-job' | 'grow'

export type Situation = 'working' | 'seeking' | 'studying'

export type City = { name: string; uf: string }

export type LinkedAccount = { provider: LinkedProvider; handle: string; linkedAt: string }

/** Fields that count toward the profile completeness. */
export type ProfileField =
  | 'areas'
  | 'startingPoint'
  | 'languages'
  | 'photo'
  | 'bio'
  | 'city'
  | 'situation'
  | 'github'
  | 'linkedin'
  | 'portfolio'

/** Suggestion made from the member's GitHub repositories, waiting for confirmation. */
export type LanguageLevel = 'basic' | 'intermediate' | 'advanced' | 'fluent' | 'native'
export type SpokenLanguage = { language: string; level: LanguageLevel }

export type GithubSuggestion = { areas: Area[]; languages: string[] }

/**
 * One account of the shared He4rt identity, used by the Hub, the Basement and
 * the Job Finder. A Basement or Job Finder account enters the Hub as is and
 * answers the Hub profile questions it has not answered yet.
 */
export type User = {
  id: string
  name: string
  email: string
  /** Null until the member confirms the e-mail; a provider that confirms it counts. */
  emailVerifiedAt: string | null
  /** Staff are `admin` and `super-admin`; captain and validator are not roles but per-squad and per-enablement. */
  role: UserRole
  /** Staff the super admin qualified to approve validators; being staff is not enough. */
  approvesValidators: boolean
  origin: AccountOrigin
  linkedAccounts: LinkedAccount[]
  /**
   * Whether the account signs in with a password. Accounts that came from a social login have none until the member
   * creates one. Computed by the API from the stored hash, which never leaves it; only the owner and the staff read it.
   */
  hasPassword: boolean
  /** Public profile handle. */
  username: string
  /** YYYY-MM-DD, required at sign-up; nobody under 18 has an account. Never public. */
  birthDate: string
  usageNoticeAcceptedAt: string | null
  /** When the member accepted the terms of use, at sign-up, in the same checkbox as the usage notice. */
  termsAcceptedAt: string | null
  /** When the member read and accepted the Showcase guidelines, once, before the first publication. */
  showcaseGuidelinesAcceptedAt: string | null
  /** Part of the staff's floor for squads. */
  codeOfConductAcceptedAt: string | null
  /** First time the member reached the Hub profile questions. */
  onboardingStartedAt: string | null
  /** When the member answered (or skipped) the last profile question. */
  onboardedAt: string | null
  objective: Objective | null
  areas: Area[]
  /** Private: only the member sees it. */
  startingPoint: StartingPoint | null
  languages: string[]
  /** Spoken languages (idiomas) with the member's level, shown in the profile's Sobre. */
  spokenLanguages: SpokenLanguage[]
  situation: Situation | null
  /** Only the administration sees it. */
  openToOpportunities: boolean
  city: City | null
  photoUrl: string | null
  bio: string
  portfolioUrl: string
  /** Profiles are born private; the member publishes them in the settings. */
  published: boolean
  githubSuggestion: GithubSuggestion | null
  /** Computed by the backend on every profile write; the member never edits it. */
  completeness: { percent: number; missing: ProfileField[] }
  /** First time the completeness reached 100%. */
  profileCompletedAt: string | null
  /** "Next steps" card beside the Feed, the /app home. */
  profileReminder: { dismissals: number; hiddenUntil: string | null }
  createdAt: string
  /**
   * Set when the member deleted the account: the row stays, anonymized (name "Um membro", no e-mail, birth date,
   * profile or logins), so what is public and collective keeps its author (src/mocks/account-deletion.ts).
   */
  deletedAt: string | null
  /**
   * Set while the staff keeps the member out (suspension, with the reason the member reads when trying to
   * sign in). The staff reactivates it. Staff accounts are never suspended.
   */
  suspension: Suspension | null
}

/** Why and when the staff suspended a member, and who did it (only the staff reads who). */
export type Suspension = { reason: string; at: string; by: string }

export type PasswordReset = { email: string; token: string; createdAt: string }

/** Social login of an e-mail without an account, kept in the session until the sign-up form is sent. */
export type PendingSocialSignUp = {
  provider: SocialProvider
  name: string
  email: string
  emailVerified: boolean
  handle: string
}

/** Social login that matched an account without a confirmed e-mail: linked after a password login. */
export type PendingSocialLink = { provider: SocialProvider; email: string; handle: string }

export type UserRole = 'member' | 'admin' | 'super-admin'

/** A project team in the He4rt organization on GitHub. Never deleted, only inactive. */
export type Squad = {
  id: string
  slug: string
  name: string
  description: string
  /** Null is a vacancy: a squad without a captain. */
  captainId: string | null
  status: 'active' | 'inactive'
  createdAt: string
  /** Shape, symbol and color, chosen by the staff; the captain can change it. Null on old squads. */
  crest?: Crest | null
  /** Elected by the squad or invited by the captain; takes over at once when the captain leaves. */
  subcaptainId?: string | null
  /** Whom the captain invited as subcaptain when the vote elected nobody; they accept or decline. */
  subcaptainInviteeId?: string | null
  /** When the current captain took over: the subcaptain vote opens by itself after the rule `subcaptain_vote_open_days`. Null on old data. */
  captainSince?: string | null
  /** Since when the squad has no captain (first seen without one); null with a captain. Feeds the staff's Acompanhamento after 14 days. */
  captainlessSince?: string | null
  /** The subcaptain left the role or became captain: another vote opens by itself as soon as it can (04/12). Null otherwise. */
  subcaptainVacatedAt?: string | null
}

/**
 * A captain is invited by the staff, or by the captain who is leaving, or the staff invites an interim during a captain's
 * leave. The person accepts (and leaves their current squad, when captain) or declines (the allocation goes back to the
 * staff in Pedidos). A succession step has `expiresAt` (rule `captain_succession_days`): unanswered, it expires.
 */
export type CaptainInvitation = {
  id: string
  squadId: string
  userId: string
  invitedBy: string
  reason: string | null
  status: 'pending' | 'accepted' | 'declined' | 'cancelled' | 'expired'
  createdAt: string
  decidedAt: string | null
  /** `interim` covers a captain's leave; absent means a captain invitation. */
  kind?: 'captain' | 'interim'
  /** The captain's exit the invitation answers (the leaving captain invited someone of the squad). */
  exitId?: string | null
  /** The captain's leave the interim invitation covers. */
  leaveId?: string | null
  expiresAt?: string | null
}

/**
 * The captain leaves at once (04/12): the reason is for the staff alone. Who takes over, in order: the subcaptain, at once;
 * without one, whoever of the squad the leaving captain invited (`inviteeId`, answers in `squad_captain_invitations`);
 * last, the staff allocates a captain. The staff answers the captain (`staffReply`) but never approves or refuses the exit.
 */
export type CaptainExit = {
  id: string
  squadId: string
  projectId: string | null
  captainId: string
  /** Only the staff and the captain who wrote it read it. */
  reason: string
  successorId: string | null
  /** Who took over: the subcaptain, the invited member, or whoever the staff allocated. Null while the squad waits. */
  successorKind: 'subcaptain' | 'invitee' | 'staff' | null
  inviteeId: string | null
  staffReply: string | null
  staffReplyBy: string | null
  staffRepliedAt: string | null
  createdAt: string
}

/**
 * A captain's temporary leave (04/12): the subcaptain steps in as interim at once; without one, the staff invites an interim
 * who accepts or declines; if nobody takes the project, the staff pauses it. It lasts `captain_leave_days`, extended once by
 * the staff; then the staff invites the interim to be captain. The reason is for the staff alone.
 */
export type CaptainLeave = {
  id: string
  squadId: string
  projectId: string
  captainId: string
  reason: string
  interimId: string | null
  endsAt: string
  extendedAt: string | null
  extendedBy: string | null
  status: 'open' | 'ended'
  /** `returned`: the captain came back; `replaced`: someone else became captain (the interim, as the staff invites at the end). */
  outcome: 'returned' | 'replaced' | null
  endedAt: string | null
  createdAt: string
}

/** What a person did in a project on GitHub: a commit, a review, a comment, or a pull request opened (once). Moving a board card is not activity. */
export type ProjectActivity = {
  id: string
  projectId: string
  userId: string
  kind: 'commit' | 'review' | 'comment' | 'pull-request'
  /** The commit, review, comment or pull request it came from: `repo#34`, a sha. */
  ref: string
  at: string
}

/** A captain's extension of the project's deadline. The first ones are the captain's; the next is a request to the staff. */
export type ProjectExtension = {
  id: string
  projectId: string
  weeks: number
  reason: string
  requestedBy: string
  status: 'approved' | 'pending' | 'refused'
  decidedBy: string | null
  decidedAt: string | null
  refusalReason: string | null
  createdAt: string
}

/** The squad's vote for subcaptain: sign-up, then yes or no on each candidate. Ballots stay secret; no score is shown. */
export type SubcaptainVote = {
  id: string
  squadId: string
  openedAt: string
  /** Null when it opened by itself. */
  openedBy: string | null
  signupEndsAt: string
  votingEndsAt: string
  status: 'open' | 'closed'
  electedId: string | null
  candidates: { userId: string; signedAt: string }[]
  ballots: { voterId: string; candidateId: string; yes: boolean }[]
}

export type AcceptanceCriterion = { id: string; text: string }
export type EvaluationCriterion = { id: string; competency: string; description: string }
export type ApplicationQuestion = { id: string; text: string; required: boolean }

/** The roles of the v1. A captain and a subcaptain are responsibilities, not roles. */
/** Squad roles. No Full-stack: an application has one role; whoever does both applies to one, and can apply again for the other. */
export type RoleId = 'back-end' | 'front-end' | 'mobile'
/**
 * `topic` is one of FEEDBACK_TOPICS of the role's area, as in the validation; null on criteria from before it.
 * `essential` (04/12): the captain marks each criterion as Essencial or Desejável; criteria from before it are Desejável.
 */
export type RoleCriterion = { id: string; text: string; topic: string | null; essential: boolean }
/**
 * A role of a project: its seats and up to five criteria, one or two of them essential. An applicant is apt
 * with every essential one and half of the desirable ones, rounded up.
 */
export type ProjectRole = { id: RoleId; seats: number; criteria: RoleCriterion[] }
/** When the captain takes applications. It closes by itself when full: three per free seat, up to 15. */
export type ApplicationWindow = { opensAt: string; closesAt: string }
/** What the applicant shows for one criterion: evidence when they say they meet it, nothing when not yet. */
/** `confirmed` is the captain's check of the criterion, null until the decision; a criterion without evidence is never confirmed. */
/** `url` is the link the captain opens to check it (a PR, a repository); null on old applications and on "Ainda não tenho". */
export type CriterionEvidence = { roleId: RoleId; criterionId: string; met: boolean; text: string; url?: string | null; confirmed?: boolean | null }

/** A project is born in the Hub with its goal and criteria; the GitHub App creates the repository and board. */
export type Project = {
  id: string
  squadId: string
  slug: string
  name: string
  goal: string
  acceptanceCriteria: AcceptanceCriterion[]
  /** @deprecated Projects no longer have evaluation criteria; read only for old validation requests (`criterionId`). */
  evaluationCriteria: EvaluationCriterion[]
  stack: string[]
  expectedLevel: StartingPoint[]
  /** Counts every active member, the captain included. */
  seats: number
  /** Derived by the API for viewers who cannot read other people's pending invitations. */
  reservedSeats?: number
  /** Derived by the API, like reservedSeats: seats reserved by role. */
  reservedByRole?: Partial<Record<RoleId, number>>
  /** Derived by the API: applications sent while the window is open, which can close it. */
  windowApplications?: number
  /** For whom the project is and who benefits from it; the staff checks it when it approves a captain's draft. */
  audience: string
  /** What is in and what is out of the project; checked like `audience`. */
  scope: string
  /** The project's general definition of done (PR reviewed, tests, README): it holds for every task. Empty on old projects. */
  definitionOfDone: AcceptanceCriterion[]
  /**
   * The captain's open questions. Projects from before roles decide by them; on projects with roles the
   * criteria decide, and the questions are optional extras, such as availability.
   */
  applicationQuestions: ApplicationQuestion[]
  /** Seats by role, besides the captain's. Empty on projects created before roles existed. */
  roles: ProjectRole[]
  applicationWindow: ApplicationWindow | null
  repository: { fullName: string; url: string } | null
  board: { number: number; url: string } | null
  /**
   * `draft`: created by the captain, waiting for the staff to approve it before the applications open (04/12);
   * the staff's own projects skip it and start `provisioning`.
   */
  status: 'draft' | 'provisioning' | 'active' | 'paused' | 'ended'
  startedAt: string | null
  endedAt: string | null
  /** Paused (04/12): nobody leads it; it still counts as the squad's one project. The staff pauses it, with a reason. */
  pausedAt?: string | null
  pauseReason?: string | null
  /** The captain on leave when it was paused: blocked from leading another project for a short time. */
  pausedCaptainId?: string | null
  /** When the staff was last reminded to reactivate it (the bell, every `paused_reminder_days`). */
  pausedRemindedAt?: string | null
  /** Planned duration in weeks (4, 6, 8 or 12), counted from the start. Null on old projects. */
  durationWeeks?: number | null
}

/** The captain's choice for one person of the previous project; `feedback` is required when they do not continue. */
export type ProjectCarryChoice = { membershipId: string; continues: boolean; feedback: string }

/** What the staff checks in a captain's draft before it approves it (docs/squads.md, Criar projeto). */
export type ProjectReviewChecklist = { what: boolean; audience: boolean; scope: boolean; stack: boolean; roles: boolean }

/**
 * The staff's review of a project the captain created as a draft. Nothing is approved by itself: past the
 * staff's deadline the request stands out in Pedidos with an alert. `carry` keeps the captain's choice about the
 * previous project's people, applied when the draft is approved.
 */
export type ProjectReview = {
  projectId: string
  requestedBy: string
  /** The captain's optional note to the staff ("Observação"); empty when none. */
  note: string
  carry: ProjectCarryChoice[]
  status: 'pending' | 'approved'
  createdAt: string
  decidedBy: string | null
  decidedAt: string | null
  checklist: ProjectReviewChecklist | null
}

/** An area of the staff's catalog of project functions. It follows an area open in the validation. */
export type ProjectArea = { area: ValidationArea; active: boolean; position: number; updatedBy: string | null; updatedAt: string | null }

/** An issue labeled "teste-de-entrada" in a He4rt repository: the page of the entry test lists them. */
export type EntryTestIssue = { id: string; repository: string; number: number | null; title: string; url: string; labeledBy: string; labeledAt: string }

/** A member's suggestion of an issue for the entry test; the staff approves it (it joins the list) or refuses with a reason. */
export type EntryTestIssueSuggestion = {
  id: string
  userId: string
  url: string
  title: string
  note: string
  status: 'pending' | 'approved' | 'refused'
  decidedBy: string | null
  decidedAt: string | null
  refusalReason: string | null
  createdAt: string
}

export type SquadMembership = {
  id: string
  squadId: string
  projectId: string
  userId: string
  /** What this member answered for, as the captain registered it. */
  /** The role of the seat; null for the captain and for participations from before roles. */
  roleId: RoleId | null
  joinedAt: string
  leftAt: string | null
  leftReason: string | null
  /** The day the member said they leave (3 days after the notice); they can cancel until then. Null when they stay. */
  leavesAt: string | null
  /**
   * Obsolete (04/12): a squad participation always shows on the published profile, so nothing reads this
   * anymore. The column stays in the database for old rows; new rows write true.
   */
  shownOnProfile: boolean
  /** Set when the captain carried this person over from the previous project: that project's membership. */
  carriedFromId?: string | null
  /** Until when a carried person can say "Não vou continuar"; without an answer, they continue. */
  continueUntil?: string | null
  /** On the membership of an ended project, for whoever the captain did not carry: the next project's id. */
  nextProjectId?: string | null
  /** The captain's private feedback to whoever was not carried; only that person, the captain and the staff read it. */
  exitFeedback?: string | null
  /** Last activity the Hub recorded (joining, "continuar"); board items and deliveries count too. Null on old data: not tracked. */
  lastActiveAt?: string | null
  /**
   * The captain's message after days without activity, in the Hub; only the person, the captain and the staff
   * read it. It is about the current stretch while sent after the last activity. Null when none was sent.
   */
  inactivityMessage?: string | null
  inactivityMessageAt?: string | null
  /** The captain who wrote it. */
  inactivityMessageBy?: string | null
  /** The person's answer: "Vou continuar" (the count starts again) or "Quero sair" (the member exit notice). */
  inactivityAnswer?: InactivityAnswer | null
  inactivityAnsweredAt?: string | null
  /** How many times the person answered "Vou continuar": after one, the next notice comes sooner and says the seat may be freed. */
  inactivityRepeats?: number
}

export type InactivityAnswer = 'continue' | 'leave'

/** The value a squad rule has now (Regras dos squads); a rule without a row uses its default. */
export type SquadRule = { key: string; value: number; updatedBy: string; reason: string; updatedAt: string }
/** Every change of a squad rule. A process uses the value in force when it started. */
export type SquadRuleChange = { id: string; key: string; from: number; to: number; actorId: string; reason: string; at: string }

/**
 * The captain asks the staff to end the project, once its acceptance criteria are met; the staff checks them and
 * approves (the project ends) or returns the request saying what is missing (`refused`, shown as "Devolvido").
 * The captain asks again whenever they want (04/12).
 */
export type ProjectEndRequest = {
  id: string
  projectId: string
  requestedBy: string
  reason: string
  /** The acceptance criteria (ids) the captain marked as met when asking; the project ends only with all of them. */
  criteriaMet: string[]
  archiveRepository: boolean
  status: 'pending' | 'approved' | 'refused'
  decidedBy: string | null
  decidedAt: string | null
  refusalReason: string | null
  createdAt: string
}

/** One per member: a pull request to a He4rt repository, merged by someone from the staff. */
export type EntryTest = {
  userId: string
  pullRequest: { repository: string; number: number; url: string; title: string }
  status: 'open' | 'approved' | 'closed'
  /** GitHub handle of the staff member who merged it. */
  reviewer: string | null
  openedAt: string
  approvedAt: string | null
}

export type SquadApplication = {
  id: string
  projectId: string
  userId: string
  answers: { questionId: string; answer: string }[]
  /** The one role of the application. Null on applications from before roles. */
  roleId: RoleId | null
  evidence: CriterionEvidence[]
  /**
   * `waitlisted`: apt, but no seat left; `offered`: a seat reserved for OFFER_DAYS for the member to confirm.
   * Confirming makes it `accepted`, which waits for the GitHub invite. `invite-expired`: the invite went
   * unaccepted and the seat was freed, by the captain or after the resend also expired. `ended`: shown as
   * "Projeto encerrado" (04/12), the project ended before a decision; nobody refused the person, who can apply to the next project.
   */
  status: 'pending' | 'waitlisted' | 'offered' | 'accepted' | 'declined' | 'withdrawn' | 'invite-expired' | 'ended'
  /** When it joined the waiting list; the list is in this order. A missed offer goes back with a new date. */
  waitlistedAt?: string | null
  /** When the seat was offered; the member has OFFER_DAYS to confirm. */
  offeredAt?: string | null
  /**
   * The one written feedback of the decision (accepted, waitlisted or declined), read by the member,
   * the captain and the staff. An offer keeps the feedback of the waitlisting. Null while pending and on `ended`.
   */
  decision: { feedback: string; decidedBy: string; decidedAt: string } | null
  githubInvite: 'not-needed' | 'pending' | 'accepted'
  /** When the GitHub invite was (last) sent; it holds the seat for INVITE_DAYS. Null on old data: never expires. */
  invitedAt?: string | null
  /** How many times the captain sent the invite again, up to INVITE_RESENDS_MAX. */
  inviteResends?: number
  createdAt: string
}

export type BoardStatus = 'backlog' | 'ready' | 'in-progress' | 'in-review' | 'done'
export type WorkKind = 'technical' | 'non-technical'

/** Read-only copy of an item on the project's GitHub board. */
export type BoardItem = {
  id: string
  projectId: string
  issue: { number: number; title: string; url: string }
  /** The task's own "Pronto quando", from the issue's section of that name; the project's definition of done holds besides it. */
  doneWhen?: string | null
  status: BoardStatus
  kind: WorkKind
  criterionId: string | null
  assigneeIds: string[]
  pullRequests: {
    number: number
    url: string
    merged: boolean
    authorId: string
    coAuthorIds: string[]
    /** Who approved the PR on GitHub. */
    reviewerIds?: string[]
    /** "Quem fez o quê" from the PR template: what the author declared for each person who wrote it. */
    declaredParts?: { userId: string; part: string }[]
  }[]
  updatedAt: string
}

export type Evidence = { kind: 'commit' | 'pull-request' | 'review'; ref: string; url: string; authorId: string }

/** A board item the captain checks against the acceptance criteria and credits to who did it. */
export type SquadDelivery = {
  id: string
  projectId: string
  boardItemId: string
  title: string
  kind: WorkKind
  criterionId: string | null
  status: 'pending' | 'accepted' | 'returned'
  collaboration: 'individual' | 'pair' | 'group'
  credits: { userId: string; part: string }[]
  /** The captain's note; the validator reads it. */
  context: string
  evidence: Evidence[]
  returnedReason: string | null
  decidedBy: string | null
  decidedAt: string | null
  /** Append-only decisions; resubmitting or accepting never erases an earlier return. */
  decisions?: { id: string; decision: 'accepted' | 'returned'; actorId: string; reason: string; at: string }[]
  createdAt: string
}

export type SquadLogKind =
  | 'project-started'
  | 'project-ended'
  | 'member-joined'
  | 'member-left'
  | 'member-removed'
  | 'member-reassigned'
  | 'captain-changed'
  | 'captain-leaving'
  | 'member-leaving'
  | 'member-carried'
  | 'captain-invited'
  | 'captain-declined'
  | 'subcaptain-vote-opened'
  | 'subcaptain-changed'
  | 'project-extended'
  | 'crest-changed'
  | 'captain-exited'
  | 'captain-leave-started'
  | 'captain-leave-ended'
  | 'interim-started'
  | 'project-paused'
  | 'project-resumed'
  | 'project-end-requested'
  | 'project-end-refused'
  | 'project-approved'
  | 'delivery-accepted'

/** Permanent record of what the squad did, project by project. */
export type SquadLogEntry = {
  id: string
  squadId: string
  projectId: string | null
  kind: SquadLogKind
  actorId: string
  subjectId: string | null
  /** Reference to what the entry is about, such as a delivery title. */
  detail: string | null
  reason: string | null
  at: string
}

export type GithubSync = {
  /** Repositories of the organization, kept current by the GitHub App; projects create or link one. */
  repositories: string[]
  lastWebhookAt: string | null
  lastSweepAt: string | null
  divergences: { id: string; description: string; detectedAt: string }[]
  /** Whether the API has the GitHub App's credentials; computed for the staff, never stored. */
  appConfigured?: boolean
}

/** Areas a validator is enabled in. v1: development only; other areas arrive with their squads. */
export type ValidationArea = Extract<Area, 'front-end' | 'back-end' | 'mobile'>

export type ValidatorApplication = {
  id: string
  userId: string
  /**
   * Where requests come first; the secondary area gets requests no primary validator could take.
   * Null only on a request sent before the specialty existed: the member never chose one.
   */
  primaryArea: ValidationArea | null
  secondaryArea: ValidationArea | null
  /** How the member guides others when they see room to improve someone's work; free text, not read from the profile. */
  mentoring: string
  /** How the member already helped the community grow: code or not (answering, organizing, mentoring). A requirement. */
  communityContribution: string
  /** LinkedIn, GitHub, portfolio and the other references, as sent. */
  links: string[]
  /** Job title and company as sent; company is null without a current employer. */
  jobTitle: string
  company: string | null
  /** Consent for job title, company and certifications to show on every validation (LGPD). Null: never given (request from before it existed). */
  employerConsentAt: string | null
  status: 'pending' | 'approved' | 'declined'
  /** A decline carries the main motive, why, and what to bring next time; an approval leaves them empty. */
  decision: { motive: DeclineMotive | null; reason: string; nextSteps: string; decidedBy: string; decidedAt: string } | null
  createdAt: string
}

/** The main motive of a decline, one per approval criterion. */
export type DeclineMotive = 'application' | 'references' | 'technical' | 'community'

/** A pause or an exit the validator asks for, with why; the staff approves it. */
export type ValidatorStepBack = { reason: string; requestedAt: string; decidedBy: string | null; decidedAt: string | null }

export type Validator = {
  userId: string
  /** The areas the staff approved; the validator picks the primary and the secondary among them. Empty: none decided yet. */
  approvedAreas: ValidationArea[]
  /** Null until the staff approves an area: a validator enabled before the specialty existed. */
  primaryArea: ValidationArea | null
  secondaryArea: ValidationArea | null
  approvedAt: string
  jobTitle: string
  company: string
  suspension: { reason: string; by: string; at: string } | null
  /** Asked: no new offers. Approved: the offers go back to the queue; accepted requests stay to finish. */
  pause: ValidatorStepBack | null
  /** Asked: no new offers. Approved: everything not recorded goes back to the queue and the validator leaves. */
  exit: ValidatorStepBack | null
  /**
   * The latest request for additional areas. Approval preserves existing qualifications and preferences;
   * both decisions remain visible until another request is submitted.
   */
  areaChange: ValidatorAreaChange | null
  lastAssignedAt: string | null
}

export type ValidatorAreaChange = {
  primaryArea: ValidationArea
  secondaryArea: ValidationArea | null
  reason: string
  requestedAt: string
  status: 'pending' | 'approved' | 'declined'
  decidedBy: string | null
  decidedAt: string | null
  note: string | null
  declineReason: string | null
  nextSteps: string | null
}

export type ValidationRequestBrief = {
  contributionKinds: string[]
  contribution: string
  area: ValidationArea
  topics: string[]
  question: string
  reference: string
}

export type ValidationRequest = {
  id: string
  memberId: string
  projectId: string
  deliveryIds: string[]
  /** Legacy requests chose a project criterion; new ones carry the member's own brief. */
  criterionId: string | null
  brief?: ValidationRequestBrief | null
  /** `offered`: shown to one validator, who reads it and accepts or declines; `assigned`: accepted. */
  status: 'queued' | 'offered' | 'assigned' | 'recorded' | 'cancelled'
  validatorId: string | null
  /** When the current offer was made; the validator has OFFER_DAYS to answer. */
  offeredAt?: string | null
  assignedAt: string | null
  /** Offers turned down, with the reason; only the staff reads them. The request is never offered again to them. */
  declines?: { validatorId: string; reason: OfferDeclineReason; note: string; at: string }[]
  conflicts: { validatorId: string; description: string; at: string }[]
  /** Set when a request goes back to the queue (conflict, suspension); it then goes to the front. */
  requeuedAt?: string | null
  /** A correction after a contestation: the new validation points to this one. */
  supersedesId?: string | null
  /** Set when the request is the captain's nomination, accepted by the member (docs/validation.md, Indicação do capitão). */
  nominationId?: string | null
  /**
   * Asked again for a delivery and area that already had a request: the member marks the new delivery as the
   * improvement of a previous validation and links the PR. The Hub does not check the PR (open item).
   */
  improvement?: { validationId: string; prUrl: string } | null
  /** Set when the request is the captain's nomination, accepted by the member (docs/validation.md, Indicação do capitão). */
  nominationId?: string | null
  /**
   * Asked again for a delivery and area that already had a request: the member marks the new delivery as the
   * improvement of a previous validation and links the PR. The Hub does not check the PR (open item).
   */
  improvement?: { validationId: string; prUrl: string } | null
  createdAt: string
  /** Read only, from the API: a queued request whose area has no available validator. Not stored. */
  unservedArea?: ValidationArea | null
}

/** `expired`: the deadline passed without an answer or a record; the API records it, not the validator. */
export type OfferDeclineReason = 'out-of-area' | 'no-time' | 'knows-member' | 'insufficient-evidence' | 'other' | 'expired'

export type ValidationPoint = { text: string; evidenceRef: string }
export type ImprovementPoint = ValidationPoint & { suggestion: string }

/** Record of what a validator saw. Immutable once recorded; a correction is a new record. */
export type Validation = {
  id: string
  requestId: string
  memberId: string
  validatorId: string
  /** Snapshot at record time: job title and company always show; company is null without a current employer. */
  validator: { name: string; jobTitle: string | null; company: string | null }
  projectId: string
  competency: string
  context: string
  contribution: string
  /** Direct response to the request's question; absent in older records. */
  answer?: string
  strengths: ValidationPoint[]
  improvements: ImprovementPoint[]
  conflictOfInterest: { declared: boolean; description: string }
  insufficientEvidence: boolean
  status: 'draft' | 'recorded'
  recordedAt: string | null
  /** When the member first opened it; publishing comes after reading. */
  readAt: string | null
  published: boolean
  publishedAt: string | null
  supersedesId: string | null
  /** Only on a validation born from a captain's nomination: the validator's verdict, never "ainda não". */
  outcome?: ValidationOutcome | null
  /** With `outcome: 'grow'`: what is missing and what to practice. */
  growth?: { missing: string; practice: string } | null
}

/** "Confirma a competência" or "Retorno para crescer": the two results of a validation the captain nominated. */
export type ValidationOutcome = 'confirms' | 'grow'

/**
 * The captain's invitation for a squad member to be validated in an area: "Quero te indicar para validação em
 * Front-end. Topa?". It reaches a validator only if the member accepts; nothing is hidden from the member.
 */
export type ValidationNomination = {
  id: string
  captainId: string
  memberId: string
  squadId: string
  /** An accepted delivery the member is credited on. */
  deliveryId: string
  area: ValidationArea
  topics: string[]
  /** What the captain asks the validator to look at. */
  question: string
  status: 'invited' | 'accepted' | 'declined'
  /** The validation request an acceptance creates. */
  requestId: string | null
  createdAt: string
  answeredAt: string | null
  /** Read only, computed by the API from the request: where an accepted nomination stands. Not stored. */
  progress?: 'queued' | 'awaiting-other-validator' | 'with-validator' | 'recorded' | 'cancelled' | null
}

/**
 * Round 1: the member names the points they disagree with and who reassesses (the same validator or
 * another); a validator answers with a new record. Round 2 (or a case the staff opens): the staff
 * keeps the record or sends it to a third validator. There is no third round.
 */
export type Contestation = {
  id: string
  validationId: string
  openedBy: string
  round: 1 | 2
  /** Round 1 only: who reassesses. */
  target: 'same' | 'other' | null
  /** The points of the validation the member disagrees with, as written there. */
  points: string[]
  reason: string
  /** `answered`: a validator recorded the new validation. `upheld`/`corrected`: the staff decided round 2. */
  status: 'open' | 'answered' | 'upheld' | 'corrected'
  decision: { by: string; note: string; at: string } | null
  createdAt: string
}

/** Where the member says they are, once a month, in relation to their objective. A label, never a score; no "nada". */
export type ObjectiveCheckInProgress = 'starting' | 'advancing' | 'close' | 'arrived'

/**
 * One answer of the monthly poll ("Como você está em relação ao seu objetivo?"). `objective` is the snapshot of the
 * member's objective when they answered. One per member and month. Only the member reads it; the staff reads totals.
 */
export type ObjectiveCheckIn = {
  id: string
  userId: string
  objective: Objective
  progress: ObjectiveCheckInProgress
  note: string | null
  answeredAt: string
}

/** What a report is about: a Feed publication or comment, or a Showcase project or feedback. */
export type ReportTargetType = 'feed-post' | 'feed-comment' | 'showcase-project' | 'showcase-feedback'

/** Why the member reports; a prototype list, the team has not decided it (docs/denuncias-e-pedidos.md, Em aberto). */
export type ReportReason = 'offensive' | 'spam' | 'private-data' | 'other'

/**
 * A report (denúncia) or a request to the staff. A report is anonymous to the person reported and the staff knows who
 * reported; it needs proof (a link, a print as a link, or a description). `support` is "Falar com a staff" and
 * `help` is "Ainda com dúvida?" of the help center. Status: `received`, then `acknowledged` ("recebemos e estamos
 * olhando", within the rule `report_first_response_days`), then `decided` (no fixed deadline).
 */
export type StaffReport = {
  id: string
  kind: 'report' | 'support' | 'help'
  /** Who reported or asked. */
  authorId: string
  /** The person reported: the author of the target. Null for a request. */
  subjectUserId: string | null
  targetType: ReportTargetType | null
  targetId: string | null
  reason: ReportReason | null
  /** The title of a request; empty on a report. */
  subject: string
  /** The description of what happened, or the message of the request. */
  message: string
  /** The link of the proof (a print goes as a link too). */
  evidenceUrl: string | null
  status: 'received' | 'acknowledged' | 'decided'
  firstResponseAt: string | null
  firstResponseBy: string | null
  /** A report decision: whether the staff took a measure. Only that reaches who reported. */
  outcome: 'measure' | 'no-measure' | null
  /** The facts the person reported reads, without anything that identifies who reported. */
  facts: string
  /** What the measure was; only the staff reads it. */
  measureNote: string
  /** The staff's answer to a request. */
  reply: string
  decidedAt: string | null
  decidedBy: string | null
  /** The person reported can appeal; who analyzes it and how soon is open. */
  appealText: string | null
  appealedAt: string | null
  createdAt: string
}

export type ReportHandler = { userId: string; designatedBy: string; designatedAt: string }

export type AnalyticsEvent = { event: string; props: Record<string, unknown>; at: string }

/** Who sees a trajectory record: only the member, signed-in members, or anyone with the link. */
export type Visibility = 'private' | 'community' | 'public'

/*
 * Public profile records. Every record has a `visibility` the member chose: it shows on the public
 * profile only when the member chose to publish it.
 */

export type DeclaredKnowledge = {
  id: string
  competency: string
  level: 'basic' | 'intermediate' | 'advanced'
  declaredAt: string
  visibility: Visibility
}

export type LearningRecord = {
  id: string
  title: string
  description: string | null
  origin: 'member' | 'basement'
  completedAt: string
  /** Link to the certificate; a validator's ones show beside the job title on every validation. */
  url: string | null
  visibility: Visibility
}

export type ExperienceRecord = {
  id: string
  role: string
  organization: string
  description: string | null
  startedAt: string
  endedAt: string | null
  visibility: Visibility
}

/** An article the member wrote outside the Hub, such as on dev.to. */
export type Article = {
  id: string
  title: string
  summary: string | null
  url: string
  source: 'dev.to'
  publishedAt: string
  visibility: Visibility
}

/** Commit, pull request, or repository the member picked to show on their profile. */
export type TechnicalEvidence = {
  id: string
  kind: 'commit' | 'pull-request' | 'repository'
  repository: string
  /** Short commit hash or pull request number; null for a repository. */
  ref: string | null
  title: string
  /** In the member's words: the problem, what they changed, and the result. Short enough for a card. */
  context: string
  url: string
  date: string
  /** Squad project this evidence belongs to; null for the member's own repositories. */
  projectId: string | null
  visibility: Visibility
}

/** Public profile of a member (Fundação stage: no squads, validations, or XP yet). */
/**
 * Trajectory records of a member. Identity (name, photo, bio, which is the profile's "Sobre", areas, languages, links) lives only
 * in `User`, the shared He4rt account; nothing here copies it.
 */
export type MemberProfile = {
  userId: string
  /** Picture on top of the profile header, as a data URL; null shows the ink band. */
  coverImageUrl: string | null
  knowledge: DeclaredKnowledge[]
  learnings: LearningRecord[]
  experiences: ExperienceRecord[]
  articles: Article[]
  evidences: TechnicalEvidence[]
}

/** Highest kind of evidence a member had in the Hub. Never a seniority, never goes down. */
export type JourneyStage = 'member' | 'prepared' | 'practicing' | 'delivered' | 'validated'

export type MemberJourney = {
  stage: JourneyStage
  /** Highest stage the member published; what visitors see. */
  publicStage: JourneyStage
  /** Captain, validator, or entry test reviewer. */
  contributor: boolean
}

/**
 * Achievement a member unlocked (docs/achievements/entities.md). Computed by the platform from the
 * facts (src/mocks/achievements.ts), never stored nor edited; only the member's choice to show it is.
 */
export type MemberAchievement = {
  id: string
  userId: string
  /** Key in the catalog of src/mocks/achievements.ts. */
  key: string
  /** When the fact happened, not when the check ran. */
  unlockedAt: string
  source: 'platform' | 'administration'
  grantReason: string | null
  /** For a private achievement: whether the record that unlocked it is published. */
  originPublic: boolean
  /** The member chose to show it on the public profile. */
  isPublic: boolean
  revokedAt: string | null
}

export type ProfileRevision = {
  id: string
  userId: string
  actorId: string
  collection: 'presentation' | 'knowledge' | 'learnings' | 'experiences' | 'articles' | 'evidences'
  recordId: string
  operation: 'update' | 'delete'
  snapshot: Record<string, unknown>
  at: string
}

export type DiscussionCategory = 'question' | 'technical' | 'learning'

/** What a discussion is about: a squad, a squad project, or one of the author's diary publications. */
export type DiscussionContext = { type: 'squad' | 'project' | 'post'; id: string }

export type DiscussionReply = { id: string; authorId: string; body: string; createdAt: string }

/** Forum discussion. Questions and answers live here, apart from the trajectory on the profile. */
export type Discussion = {
  id: string
  title: string
  category: DiscussionCategory
  authorId: string
  body: string
  createdAt: string
  context: DiscussionContext | null
  replies: DiscussionReply[]
  /** Reply the author marked as the one that solved the question. */
  solvedReplyId: string | null
}

/** Area of a Showcase project: any kind of work, not only code. */
export type ShowcaseArea = 'development' | 'design' | 'content' | 'data' | 'other'

/**
 * A project a member presents in the Showcase to get feedback ("retorno") on what they ask about.
 * Apart from the squad's `Project` and from the Feed's `MemberProject`; squad projects do not enter yet.
 * While `publishedAt` is null it is the author's draft, saved as they type; the slug comes with the
 * publication. Each member has one draft at a time.
 */
export type ShowcaseProject = {
  id: string
  slug: string | null
  /** Up to 50 characters. */
  title: string
  /** Up to 140 characters: the card's sentence. */
  summary: string
  area: ShowcaseArea
  authorId: string
  /** Where the work lives: the code, the Figma file, the video, the notebook. */
  link: string
  /** Design: the kind of work; Conteúdo: the format (SHOWCASE_KINDS). */
  kind: string | null
  /** Dados: where the data came from. */
  dataSource: string | null
  /** Outras áreas: the area in the author's words. */
  areaName: string | null
  /** Tools, or subjects in Conteúdo. */
  tools: string[]
  /** Up to 4; the first is the card's cover. */
  images: string[]
  /** Conteúdo as an article or newsletter: the text itself, read inside the project page. */
  article: { fileName: string | null; markdown: string } | null
  /** Markdown. */
  about: string
  /** Where "Sobre o projeto" came from: the imported README, or written in the form. */
  aboutSource: 'readme' | 'written'
  /** Desenvolvimento pulled from GitHub: what the He4rt GitHub App read from the repository. */
  github: ShowcaseRepository | null
  createdAt: string
  updatedAt: string
  publishedAt: string | null
  /** 0 to 2, in the author's order; none means the project is open to general feedback. */
  helpRequests: ShowcaseHelpRequest[]
  /** Declared by the author: a paid product, a SaaS, work for a company. Transparency, never a limit. */
  commercial: boolean
  /**
   * The author chose, when publishing, to share it in the Feed too: members see a card linking to it,
   * dated by its publication. Its feedback stays in the Showcase. Off by default.
   */
  sharedOnFeed: boolean
  /** Published projects show on the author's profile; the author can choose "Não mostrar no perfil". */
  shownOnProfile: boolean
  /**
   * The author deleted it: gone from the Showcase, the profile and the Feed; its feedback stays archived
   * with the project (docs/showcase.md, Editar e excluir).
   */
  deletedAt: string | null
}

/** The repository behind a Desenvolvimento project, as read when the member picked it. */
export type ShowcaseRepository = {
  /** `owner/name`, in lower case. */
  fullName: string
  archived: boolean
  /** Last push to the default branch. */
  pushedAt: string
  openIssues: number
  license: string | null
  /** By the share GitHub reports, largest first. */
  languages: string[]
  readAt: string
}

/**
 * What the author wants help with. The card shows the question and the topic, never the context.
 * `topic` is one of the area's topics (HELP_TOPICS in the Showcase feature).
 */
export type ShowcaseHelpRequest = {
  /** Given by the action; a feedback names the questions it answers by these ids. */
  id: string
  /** Up to 120 characters. */
  question: string
  /** Up to 280 characters. */
  context: string | null
  topic: string | null
}

/**
 * One feedback on a Showcase project, or a reply to one (`parentId`, one level deep). The card counts
 * the feedbacks, never the replies; nothing ranks by them. `questionIds` are the help requests the body
 * quotes (`> question`), worked out by the action; none means a free subject ("Outros assuntos").
 */
export type ShowcaseFeedback = {
  id: string
  projectId: string
  authorId: string
  parentId: string | null
  /** Markdown. */
  body: string
  questionIds: string[]
  createdAt: string
}

/** "Útil" on a feedback: one per member and feedback; it never orders the conversation. */
export type ShowcaseFeedbackVote = { feedbackId: string; userId: string; createdAt: string }

/** A project the member saved to come back to. */
export type ShowcaseSave = { projectId: string; userId: string; createdAt: string }

/** Learning reactions to a publication. Never XP, never an order for the Feed. */
export type ReactionType = 'inspiring' | 'learned' | 'support' | 'liked'

export type PostReaction = { userId: string; type: ReactionType; createdAt: string }

/**
 * Study track: a member's own line of publications about one theme, such as
 * "IA aplicada", showing how they evolve in it. The interface says "trilha".
 */
export type FeedCollection = { id: string; userId: string; name: string; createdAt: string }

/**
 * Short comment on a publication, for members who can read it in the Feed. No replies and no
 * reactions on comments. Deleting one hides it for everyone and keeps it for moderation.
 */
export type FeedComment = {
  id: string
  postId: string
  userId: string
  body: string
  createdAt: string
  deletedAt: string | null
  /** Set when the staff removed it; then `deletedAt` is set too. */
  removal: Removal | null
  /** Last time the author edited the text; members see the mark "editado". */
  editedAt: string | null
}

/**
 * The staff took a publication or comment down, with a reason. The author sees the reason; the
 * other members just stop seeing it; who removed it stays with the administration.
 */
export type Removal = { reason: string; removedBy: string; removedAt: string }

/** A publication a member saved to read again, like a bookmark. Only that member sees it. */
export type FeedBookmark = { userId: string; postId: string; createdAt: string }

/** The four kinds of post of the Mural da He4rt. */
export type MuralPostKind = 'news' | 'notice' | 'application' | 'event'

/** Fixed reactions of the mural; a member may mark more than one on the same post. */
export type MuralReactionType = 'hype' | 'wow' | 'achievement'

export type MuralReaction = { userId: string; type: MuralReactionType; createdAt: string }

/** What a mural post says. Each kind fills its own fields; the others stay null. */
export type MuralPostContent = {
  kind: MuralPostKind
  title: string
  /** Text of news and notices; the criteria of an application; the description of an event. */
  body: string
  /** News: where to read what changed. */
  linkUrl: string | null
  /** Application: the squad project it opens seats in; the seats come from the project. */
  projectId: string | null
  opensAt: string | null
  closesAt: string | null
  /** Event: start in UTC, shown in the reader's time zone. */
  startsAt: string | null
  durationMinutes: number | null
  place: EventPlace | null
  recordingUrl: string | null
}

/** An edit of a published post: the text it replaced, kept for the staff. */
export type MuralRevision = {
  content: MuralPostContent
  editedBy: string
  replacedAt: string
  /** Event edits that changed the date, time or link: whether the staff chose to warn the members. */
  notifiedMembers: boolean | null
}

/**
 * Post of the Mural da He4rt, the community's official page. Every post is signed by He4rt
 * Developers; who wrote, published and edited it stays with the staff. States that follow dates
 * (an event happening, an application closing) are computed, never stored.
 */
export type MuralPost = MuralPostContent & {
  id: string
  /** Pinned notices open the mural and the Feed, newest pin first. */
  pinnedAt: string | null
  createdBy: string
  createdAt: string
  publishedBy: string | null
  /** When members start seeing it: null for a draft, a future date when scheduled. */
  publishAt: string | null
  /** Last edit after publication; members see "editado". */
  editedAt: string | null
  /** Taken off the mural; kept for the staff. */
  unpublishedAt: string | null
  unpublishedBy: string | null
  revisions: MuralRevision[]
  reactions: MuralReaction[]
}

/** Kinds of post that notify members; each member can turn one off in the settings. */
export type MuralNotifiedKind = 'event' | 'application'

/**
 * Strip at the top of the home: a notice of the community or a partner's announcement,
 * always labeled as one or the other. The newest active one shows.
 */
/**
 * Settings of the community the staff changes in /admin. The WhatsApp group is the official community
 * (PRODUCT.md); its invite link changes over time, so the staff keeps it current here.
 */
export type CommunitySettings = {
  whatsappInviteUrl: string | null
  whatsappInviteUpdatedAt: string | null
  /** Staff member who last changed the link; only the staff reads it. */
  whatsappInviteUpdatedBy: string | null
}

export type HomeBanner = {
  id: string
  kind: 'notice' | 'partner'
  /** Name of the partner, for `partner` banners. */
  partner: string | null
  text: string
  link: { label: string; url: string } | null
  active: boolean
  createdAt: string
}

/** How much a learning got the member closer to the objective. A label, never a score. */
export type ObjectiveProgress = 'none' | 'little' | 'a-lot' | 'very-much'

/**
 * Publication of the learning diary. It is a record of its author's trajectory:
 * it always exists for the author, and goes to the community Feed or the public
 * profile only when the author chooses. The author can edit the text; each edit keeps the
 * previous version for moderation, and members see when it was last edited.
 */
export type FeedPost = {
  id: string
  userId: string
  learned: string
  applied: string
  /**
   * Obsolete (04/12): the monthly poll of the objective replaced this question on each publication. Old posts
   * keep their answer for the author to read; new ones are null. The API never sends it to other authors.
   */
  objectiveProgress: ObjectiveProgress | null
  /** Learning record of the author's trajectory this publication belongs to, when they chose one. */
  learningId: string | null
  /**
   * Set when the publication shares one of the author's projects: its text lives in the project,
   * `learned` and `applied` stay empty and `objectiveProgress` is unused. It is not a diary entry, so
   * the trajectory, the profile's diary and the diary achievements leave it out.
   */
  projectId: string | null
  /** Members see it in the Feed. On by default in the form. */
  sharedOnFeed: boolean
  /** Visitors see it in the public profile, when the profile is published. Off by default. */
  shownOnProfile: boolean
  /** Collections of the author; a publication can be in several or none. */
  collectionIds: string[]
  reactions: PostReaction[]
  /** Everyone sees how many reactions this publication got; off means only the author sees them. */
  showReactionCounts: boolean
  createdAt: string
  /** Deleted by the author or removed by the staff: gone for every member, kept for moderation and audit. */
  deletedAt: string | null
  /** Set when the staff removed it; then `deletedAt` is set too. */
  removal: Removal | null
  /** Last time the author edited the text; members see it on the card. */
  editedAt: string | null
  /** Earlier versions of the text, oldest first, seen only by moderation. */
  revisions: (Pick<FeedPost, 'learned' | 'applied' | 'objectiveProgress'> & { replacedAt: string })[]
}

/** Legacy intentions are kept only in the moderation history. New questions live in the forum. */
export type ProjectIntent = 'showcase' | 'help'

/** What the He4rt GitHub App last read from a member's repository. */
export type RepositoryRead = {
  name: string
  description: string | null
  language: string | null
  license: string | null
  /** Last push to the default branch. */
  pushedAt: string
  /** Root files the Hub reads; null when the repository does not have one. Markdown, as on GitHub. */
  files: { product: string | null; metrics: string | null; readme: string | null }
}

/**
 * A member's own project ("projeto pessoal"), shared in the Feed from one of their GitHub repositories.
 * Not the squad's `Project`, which the staff creates. The preview leads straight to GitHub;
 * questions are forum discussions linked to the publication.
 * Reactions, comments and bookmarks live in the publication that shares it (`FeedPost.projectId`).
 */
export type MemberProject = {
  id: string
  userId: string
  repository: { fullName: string; url: string }
  /** What the author tells the community about it. */
  pitch: string
  read: RepositoryRead
  /** Unavailable when the repository was deleted or made private: the last read stays. */
  repositoryStatus: 'available' | 'unavailable'
  readAt: string
  createdAt: string
  revisions: { intent: ProjectIntent; pitch: string; helpRequest: string | null; replacedAt: string }[]
}

/** Areas the Matriz covers for now. */
export type MatrixArea = 'front-end' | 'back-end' | 'cybersec' | 'qa'

/** Where the member says they are in an area of the Matriz. */
export type Seniority = 'junior-1' | 'junior-2' | 'mid-1' | 'mid-2' | 'senior'

/** A span of time the member picks on the Matriz: 2 weeks up to 2 years. */
export type MatrixTimeframe = '2w' | '1m' | '3m' | '6m' | '1y' | '2y'

/**
 * Matriz (temporary name): the member's self-assessment of the skills of their areas, from 1 (has not
 * learned it yet) to 10, and where they want to be in 6 months. A declaration, never a validation:
 * only the member sees it.
 */
export type SkillMatrix = {
  userId: string
  /** One area per matrix: the member picks the one they work in. */
  area: MatrixArea
  seniority: Seniority
  /** One per skill of the area, once the member rated where they are today. */
  skills: { skill: string; current: number; target: number | null }[]
  /** Set while every skill has a level today and a goal. */
  completedAt: string | null
  /** When the member wants to rate themselves again, counted from `completedAt`; null is 6 months. */
  reassessIn: MatrixTimeframe | null
  /** How soon the member wants to reach the next seniority; null while not set and for a senior. */
  promotionIn: MatrixTimeframe | null
  updatedAt: string
}

/** What a notification is about; Laravel's `type` column, the notification class. */
export type NotificationType =
  | 'captain-invited'
  | 'application-decided'
  | 'seat-offered'
  | 'project-continued'
  | 'delivery-decided'
  | 'request-decided'
  | 'inactivity-message'
  | 'member-reassigned'
  /** Validation: offers, deadlines, decisions and contestations; see `notifyOnce`. */
  | 'validation'
  /** The staff gave a removed Feed publication or comment back to its author. */
  | 'moderation-restored'
  /** The staff made the person staff or took the role away. */
  | 'role-changed'
  /** Who leads the squad changed (captain left or away, interim, project paused or resumed): said to the squad, never the reason. */
  | 'squad-captain'
  /** What the captain or the staff must watch: inactivity, no subcaptain, a paused project, a leave that ended. */
  | 'squad-follow-up'
  /** A report or a request to the staff: its first answer and its decision, said to each party. */
  | 'report'

/**
 * What the bell shows: a short pt-BR sentence and the screen it opens. A validation notification also
 * has a line of detail, the event it tells about (`key`, so it is sent once) and when what it announced
 * stopped existing (an offer that went to someone else): then it stays, but not as pending.
 */
export type NotificationData = { title: string; url: string; body?: string; key?: string; expiredAt?: string }

/** A database notification of Laravel: one notice to one user, read when they open it. */
export type UserNotification = {
  id: string
  type: NotificationType
  /** The user it is for (`notifiable_id`; `notifiable_type` is always User). */
  notifiableId: string
  data: NotificationData
  readAt: string | null
  createdAt: string
}

export type MockDb = {
  users: User[]
  /** Server-side only: passwords by user id. Accounts created by social login have none. */
  passwords: Record<string, string>
  passwordResets: PasswordReset[]
  pendingSocialSignUp: PendingSocialSignUp | null
  pendingSocialLink: PendingSocialLink | null
  /** Signed-in member of /app. */
  session: { userId: string } | null
  /** Signed-in admin of /admin; a separate entry from the member session. */
  adminSession: { userId: string } | null
  /** Newest last; read through the Feed, which sorts them. */
  feedPosts: FeedPost[]
  feedCollections: FeedCollection[]
  feedBookmarks: FeedBookmark[]
  /** Oldest first, as they read under the publication. */
  feedComments: FeedComment[]
  muralPosts: MuralPost[]
  /** Last time each member opened the mural, for the dot on its sidebar item. */
  muralReads: { userId: string; seenAt: string }[]
  /** Notifications of the mural each member turned off. */
  muralNotificationOptOuts: { userId: string; kind: MuralNotifiedKind }[]
  /** Bell notifications each member turned off, by preference (src/mocks/notifications.ts); mandatory ones never go here. */
  notificationOptOuts: { userId: string; preference: string }[]
  /** Oldest first; each user receives only their own. */
  notifications: UserNotification[]
  memberProjects: MemberProject[]
  homeBanners: HomeBanner[]
  communitySettings: CommunitySettings
  /** What PostHog would receive, newest first. */
  events: AnalyticsEvent[]
  profiles: MemberProfile[]
  profileRevisions: ProfileRevision[]
  skillMatrices: SkillMatrix[]
  discussions: Discussion[]
  showcaseProjects: ShowcaseProject[]
  showcaseFeedbacks: ShowcaseFeedback[]
  showcaseFeedbackVotes: ShowcaseFeedbackVote[]
  showcaseSaves: ShowcaseSave[]
  squads: Squad[]
  projects: Project[]
  memberships: SquadMembership[]
  entryTests: EntryTest[]
  applications: SquadApplication[]
  boardItems: BoardItem[]
  deliveries: SquadDelivery[]
  squadLog: SquadLogEntry[]
  projectEndRequests: ProjectEndRequest[]
  projectReviews: ProjectReview[]
  /** The staff's catalog of project functions; empty uses the defaults (src/mocks/squads.ts, `projectAreaCatalog`). */
  projectAreas: ProjectArea[]
  entryTestIssues: EntryTestIssue[]
  entryTestIssueSuggestions: EntryTestIssueSuggestion[]
  squadRules: SquadRule[]
  squadRuleChanges: SquadRuleChange[]
  captainInvitations: CaptainInvitation[]
  projectExtensions: ProjectExtension[]
  subcaptainVotes: SubcaptainVote[]
  captainExits: CaptainExit[]
  captainLeaves: CaptainLeave[]
  projectActivities: ProjectActivity[]
  githubSync: GithubSync
  validatorApplications: ValidatorApplication[]
  validators: Validator[]
  validationRequests: ValidationRequest[]
  /** Computed by the API for active validators; queue counts do not disclose other members' requests. */
  validationQueueSize?: number
  validations: Validation[]
  contestations: Contestation[]
  /** What the staff did to people and to community content, oldest first; only the staff reads it. */
  activityLog: ActivityEntry[]
  /** Manual achievements the staff created (the catalog's own manual ones need no row). */
  staffAchievements: StaffAchievement[]
  /** Manual achievements the staff granted to members, with the reason. */
  achievementGrants: AchievementGrant[]
  /** Captain's invitations to be validated; a captain reads their own, a member the ones for them. */
  validationNominations: ValidationNomination[]
  /** The monthly poll of the objective: each member reads only their own answers. */
  objectiveCheckIns: ObjectiveCheckIn[]
  /** The months a member dismissed the poll card; their own, like the answers. */
  objectiveCheckInDismissals: { userId: string; month: string }[]
  /** Read only, for the staff: how many answered each way in each month. No names, no rows. Not stored. */
  objectiveCheckInTotals?: { month: string; progress: ObjectiveCheckInProgress; count: number }[]
  /** Reports and requests to the staff; only the designated group reads them all. */
  reports: StaffReport[]
  /** The two or three staff who read reports and requests (docs/denuncias-e-pedidos.md). */
  reportHandlers: ReportHandler[]
}

/** One thing the staff did, for the administration's log (Laravel's `activity_log`). */
export type ActivityAction =
  | 'user.suspended'
  | 'user.reinstated'
  | 'user.deleted'
  | 'user.role-changed'
  | 'user.validator-approver-changed'
  | 'feed.post-removed'
  | 'feed.comment-removed'
  | 'feed.post-restored'
  | 'feed.comment-restored'
  | 'achievement.created'
  | 'achievement.granted'
  | 'achievement.revoked'

export type ActivityEntry = {
  id: string
  actorId: string
  action: ActivityAction
  /** What it was done to: `user`, `feed_post`, `feed_comment` or `achievement`. */
  subjectType: 'user' | 'feed_post' | 'feed_comment' | 'achievement'
  subjectId: string
  reason: string | null
  at: string
}

/** A manual achievement the staff made up; its `key` is `staff-<id>` and it appears with the catalog's. */
export type StaffAchievement = {
  id: string
  name: string
  description: string
  glyph: string
  createdBy: string
  createdAt: string
}

/** A manual achievement given to a member by the staff; revoking keeps the row and who did it. */
export type AchievementGrant = {
  id: string
  userId: string
  /** A manual key of the catalog, or `staff-<id>`. */
  key: string
  grantedBy: string
  reason: string
  grantedAt: string
  revokedAt: string | null
  revokedBy: string | null
  revokeReason: string | null
}

export const DEMO_PASSWORD = 'password'

/** Builds a user with every optional field empty and its completeness computed. */
export function makeUser(
  fields: Pick<User, 'id' | 'name' | 'email' | 'username' | 'birthDate'> & Partial<Omit<User, 'completeness'>>,
): User {
  return withCompleteness({
    emailVerifiedAt: null,
    role: 'member',
    approvesValidators: false,
    origin: 'hub',
    linkedAccounts: [],
    hasPassword: false,
    deletedAt: null,
    suspension: null,
    usageNoticeAcceptedAt: null,
    termsAcceptedAt: null,
    showcaseGuidelinesAcceptedAt: null,
    codeOfConductAcceptedAt: null,
    onboardingStartedAt: null,
    onboardedAt: null,
    objective: null,
    areas: [],
    startingPoint: null,
    languages: [],
    spokenLanguages: [],
    situation: null,
    openToOpportunities: false,
    city: null,
    photoUrl: null,
    bio: '',
    portfolioUrl: '',
    published: false,
    githubSuggestion: null,
    profileCompletedAt: null,
    profileReminder: { dismissals: 0, hiddenUntil: null },
    createdAt: new Date().toISOString(),
    completeness: { percent: 0, missing: [] },
    ...fields,
  })
}

const joined = (date: string) => ({
  emailVerifiedAt: date,
  usageNoticeAcceptedAt: date,
  termsAcceptedAt: date,
  onboardingStartedAt: date,
  onboardedAt: date,
  createdAt: date,
})

const linked = (provider: LinkedProvider, handle: string, linkedAt: string): LinkedAccount => ({
  provider,
  handle,
  linkedAt,
})

const post = (
  id: string,
  userId: string,
  createdAt: string,
  fields: Pick<FeedPost, 'learned' | 'applied' | 'objectiveProgress'> & Partial<FeedPost>,
): FeedPost => ({
  id,
  userId,
  createdAt,
  learningId: null,
  projectId: null,
  sharedOnFeed: true,
  shownOnProfile: false,
  collectionIds: [],
  reactions: [],
  showReactionCounts: false,
  deletedAt: null,
  removal: null,
  editedAt: null,
  revisions: [],
  ...fields,
})

const reacted = (userId: string, type: ReactionType, createdAt: string): PostReaction => ({ userId, type, createdAt })

/** Onboarded member with a published profile and the GitHub linked under the same handle. */
function member({
  since,
  ...fields
}: Pick<User, 'id' | 'name' | 'username' | 'bio' | 'areas' | 'languages'> &
  Partial<User> & { since: string }): User {
  return makeUser({
    email: `${fields.username}@he4rt.dev`,
    birthDate: '1997-05-20',
    ...joined(since),
    linkedAccounts: [linked('github', fields.username, since)],
    objective: 'grow',
    published: true,
    ...fields,
  })
}

/** A seeded mural post: written and published by Daniel unless told otherwise. */
function muralPost(post: Partial<MuralPost> & Pick<MuralPost, 'id' | 'kind' | 'title' | 'body' | 'createdAt'>): MuralPost {
  return {
    linkUrl: null, projectId: null, opensAt: null, closesAt: null, startsAt: null, durationMinutes: null,
    place: null, recordingUrl: null, pinnedAt: null, createdBy: 'u1', publishedBy: 'u1', publishAt: post.createdAt,
    editedAt: null, unpublishedAt: null, unpublishedBy: null, revisions: [], reactions: [],
    ...post,
  }
}

const seed: MockDb = {
  users: [
    makeUser({
      id: 'u1',
      name: 'Daniel Reis',
      email: 'daniel@he4rt.dev',
      username: 'daniel',
      birthDate: '1996-04-12',
      role: 'super-admin',
      ...joined('2025-01-10T12:00:00Z'),
      linkedAccounts: [
        linked('discord', 'danielhe4rt', '2025-01-10T12:00:00Z'),
        linked('github', 'danielhe4rt', '2025-01-10T12:00:00Z'),
      ],
      objective: 'grow',
      areas: ['full-stack', 'back-end'],
      startingPoint: 'senior',
      languages: ['PHP', 'TypeScript'],
      situation: 'working',
      city: { name: 'São Paulo', uf: 'SP' },
      bio: 'Fundador da He4rt Developers. Laravel, comunidade e café.',
      published: true,
    }),
    makeUser({
      id: 'u2',
      name: 'Ana Souza',
      email: 'ana@he4rt.dev',
      username: 'ana-souza',
      birthDate: '2001-09-30',
      ...joined('2025-03-22T12:00:00Z'),
      linkedAccounts: [linked('github', 'ana-souza', '2025-03-22T12:00:00Z')],
      objective: 'get-job',
      areas: ['back-end', 'front-end'],
      startingPoint: 'junior',
      languages: ['PHP', 'SQL', 'TypeScript', 'Shell'],
      spokenLanguages: [{ language: 'Português', level: 'native' }, { language: 'Inglês', level: 'intermediate' }],
      situation: 'seeking',
      openToOpportunities: true,
      city: { name: 'Recife', uf: 'PE' },
      portfolioUrl: 'https://ana-souza.dev',
      bio:
        'Passei quatro anos no suporte técnico de um provedor de internet e foi lá que comecei a automatizar tarefas com scripts em Bash.\n\nHoje estudo PHP e Laravel e faço sistemas pequenos para comércios do bairro. Quero trabalhar com back-end em um time que revise código junto.\n\nGosto de entender por que algo quebrou antes de corrigir. É o que mais aparece nas minhas publicações.',
      published: true,
    }),
    makeUser({
      id: 'u3',
      name: 'Bruno Lima',
      email: 'bruno@he4rt.dev',
      username: 'bruno-lima',
      birthDate: '1999-06-01',
      ...joined('2025-06-05T12:00:00Z'),
      emailVerifiedAt: null,
      objective: 'learn',
      areas: ['back-end'],
      startingPoint: 'beginner',
      languages: ['Java'],
    }),
    makeUser({
      id: 'u4',
      name: 'Carla Mendes',
      email: 'carla@basement.dev',
      username: 'carla-mendes',
      birthDate: '2000-11-02',
      origin: 'basement',
      emailVerifiedAt: '2025-08-14T12:00:00Z',
      createdAt: '2025-08-14T12:00:00Z',
      linkedAccounts: [linked('google', 'carla.mendes', '2025-08-14T12:00:00Z')],
    }),
    makeUser({
      id: 'u5',
      name: 'Pedro Alves',
      email: 'pedro@jobfinder.dev',
      username: 'pedro-alves',
      birthDate: '1994-03-21',
      origin: 'job-finder',
      emailVerifiedAt: '2025-09-01T12:00:00Z',
      createdAt: '2025-09-01T12:00:00Z',
      // Answered in the Job Finder, which shares the identity.
      objective: 'get-job',
      areas: ['back-end'],
      linkedAccounts: [linked('github', 'pedro-alves', '2025-09-01T12:00:00Z')],
    }),
    member({
      id: 'u8',
      name: 'Marina Duarte',
      username: 'marina-duarte',
      since: '2025-01-15T12:00:00Z',
      role: 'admin',
      startingPoint: 'senior',
      areas: ['devops'],
      languages: ['Python'],
      bio: 'Staff da He4rt. Cuida dos repositórios da organização.',
    }),
    member({
      id: 'u9',
      name: 'Diego Ramos',
      username: 'diego-ramos',
      since: '2025-05-02T12:00:00Z',
      startingPoint: 'senior',
      areas: ['back-end'],
      languages: ['PHP', 'TypeScript'],
      bio: 'Engenheiro de software. Valida trabalho de squads.',
      // A validator keeps GitHub and LinkedIn linked (P4).
      linkedAccounts: [linked('github', 'diego-ramos', '2025-05-02T12:00:00Z'), linked('linkedin', 'diego-ramos', '2025-05-02T12:00:00Z')],
    }),
    member({
      id: 'u10',
      name: 'Letícia Prado',
      username: 'leticia-prado',
      since: '2025-07-09T12:00:00Z',
      startingPoint: 'mid',
      areas: ['front-end'],
      languages: ['TypeScript'],
      bio: 'Front-end, acessibilidade e testes.',
    }),
    member({
      id: 'u11',
      name: 'Gustavo Nogueira',
      username: 'gustavo-nogueira',
      since: '2026-02-11T12:00:00Z',
      startingPoint: 'beginner',
      areas: ['back-end'],
      languages: ['PHP'],
      bio: 'Estudando Laravel e procurando o primeiro projeto em time.',
    }),
    // Signs in only with Google: no password until she creates one (Configurações › Senha).
    member({
      id: 'u12',
      name: 'Bianca Teixeira',
      username: 'bianca-teixeira',
      since: '2026-10-05T12:00:00Z',
      startingPoint: 'beginner',
      areas: ['front-end'],
      languages: ['JavaScript'],
      bio: 'Entrei pelo Google e estou aprendendo front-end.',
      published: false,
      linkedAccounts: [linked('google', 'bianca.teixeira', '2026-10-05T12:00:00Z')],
    }),
    makeUser({
      id: 'u6',
      name: 'Rafael Costa',
      email: 'rafael@he4rt.dev',
      username: 'rafael-costa',
      birthDate: '1993-02-17',
      ...joined('2025-02-03T12:00:00Z'),
      objective: 'grow',
      areas: ['back-end'],
      startingPoint: 'senior',
      languages: ['PHP', 'Go'],
      situation: 'working',
      bio:
        'Trabalho com back-end há nove anos, a maior parte em PHP e Go.\n\nComo capitão do squad Loja Comunitária, organizo as entregas e reviso os pull requests. Como validador, leio o trabalho de quem está em outros squads.',
      published: true,
      linkedAccounts: [linked('github', 'rafael-costa', '2025-02-03T12:00:00Z')],
    }),
    makeUser({
      id: 'u7',
      name: 'Júlia Martins',
      email: 'julia@he4rt.dev',
      username: 'julia-martins',
      birthDate: '2002-07-08',
      ...joined('2025-11-20T12:00:00Z'),
      objective: 'get-job',
      areas: ['front-end'],
      startingPoint: 'junior',
      languages: ['TypeScript'],
      situation: 'studying',
      // A validator request needs a public profile; hers was declined (validatorApplications va2).
      published: true,
      linkedAccounts: [linked('github', 'julia-martins', '2025-11-20T12:00:00Z')],
    }),
  ],
  passwords: Object.fromEntries(Array.from({ length: 11 }, (_, i) => [`u${i + 1}`, DEMO_PASSWORD])),
  passwordResets: [],
  pendingSocialSignUp: null,
  pendingSocialLink: null,
  session: null,
  adminSession: null,
  feedPosts: [
    post('j4', 'u2', '2026-04-20T21:00:00Z', {
      learned: 'Ainda não entendi como ler o EXPLAIN do MySQL.',
      applied: 'Uma consulta de relatório continua lenta; anotei para estudar índices.',
      objectiveProgress: 'none',
      learningId: 'a2',
      sharedOnFeed: false,
    }),
    post('j2', 'u2', '2026-05-03T19:30:00Z', {
      learned: 'Escrever testes antes de refatorar mostra o comportamento atual, inclusive os bugs.',
      applied: 'Testei o cálculo de frete antes de mexer nele e encontrei dois bugs antigos: peso arredondado errado e CEP de outro estado ignorado.',
      objectiveProgress: 'a-lot',
      learningId: 'a3',
      shownOnProfile: true,
    }),
    post('j1', 'u2', '2026-08-12T20:15:00Z', {
      learned: 'Tarefas lentas, como enviar e-mail, não devem rodar dentro da requisição do usuário.',
      applied: 'Movi o envio de e-mail do checkout de um cliente para uma fila com três tentativas e aprendi a olhar a failed_jobs antes de culpar o SMTP.',
      objectiveProgress: 'very-much',
      learningId: 'a2',
      shownOnProfile: true,
    }),
    post('p1', 'u1', '2026-10-02T13:10:00Z', {
      learned: 'Filas no Laravel com retry e backoff: um job que falha não precisa derrubar o resto.',
      applied: 'Mudei o envio de e-mails do Hub para uma fila com 3 tentativas e espera crescente.',
      objectiveProgress: 'a-lot',
    }),
    post('p2', 'u2', '2026-10-20T18:42:00Z', {
      learned: 'Como o leitor de tela anuncia mudanças com aria-live, e quando polite basta.',
      applied: 'Coloquei a mensagem de erro do meu formulário de contato numa região aria-live.',
      objectiveProgress: 'very-much',
      shownOnProfile: true,
      collectionIds: ['c2'],
      reactions: [reacted('u1', 'learned', '2026-10-21T10:00:00Z'), reacted('u3', 'liked', '2026-10-22T10:00:00Z')],
      editedAt: '2026-10-21T09:10:00Z',
      revisions: [
        {
          learned: 'Como o leitor de tela anuncia mudanças com aria-live.',
          applied: 'Coloquei a mensagem de erro do meu formulário de contato numa região aria-live.',
          objectiveProgress: 'very-much',
          replacedAt: '2026-10-21T09:10:00Z',
        },
      ],
    }),
    post('p3', 'u3', '2026-10-28T22:05:00Z', {
      learned: 'A diferença entre interface e classe abstrata em Java, na prática.',
      applied: 'Refiz o exercício de pagamentos com uma interface e duas implementações.',
      objectiveProgress: 'little',
    }),
    post('p4', 'u2', '2026-11-04T11:30:00Z', {
      learned: 'Ainda não entendi bem quando usar useEffect. Li a página "You might not need an effect".',
      applied: 'Tirei dois efeitos que só copiavam props para state no meu projeto de estudo.',
      objectiveProgress: 'little',
      sharedOnFeed: false,
      collectionIds: ['c1'],
    }),
    post('p5', 'u1', '2026-11-12T09:15:00Z', {
      learned: 'Índices compostos no MySQL: a ordem das colunas muda quais consultas o índice atende.',
      applied: 'Inverti a ordem de um índice e a consulta de membros caiu de 900ms para 12ms.',
      objectiveProgress: 'a-lot',
    }),
    post('p6', 'u2', '2026-11-16T20:00:00Z', {
      learned: 'Testes de componente com Testing Library: buscar pelo papel e não pela classe.',
      applied: 'Reescrevi os testes do meu formulário para usar getByRole.',
      objectiveProgress: 'none',
      shownOnProfile: true,
      collectionIds: ['c1'],
      showReactionCounts: true,
      reactions: [
        reacted('u1', 'learned', '2026-11-17T09:00:00Z'),
        reacted('u3', 'support', '2026-11-17T12:00:00Z'),
        reacted('u4', 'learned', '2026-11-18T08:00:00Z'),
      ],
    }),
    // Publications that share members' projects; their text lives in memberProjects.
    post('pp3', 'u8', '2026-11-16T10:00:00Z', { learned: '', applied: '', objectiveProgress: 'none', projectId: 'mp3' }),
    post('pp2', 'u2', '2026-11-19T20:00:00Z', {
      learned: '',
      applied: '',
      objectiveProgress: 'none',
      projectId: 'mp2',
      shownOnProfile: true,
      reactions: [reacted('u9', 'inspiring', '2026-11-20T09:00:00Z'), reacted('u3', 'liked', '2026-11-20T11:00:00Z')],
    }),
    post('pp1', 'u9', '2026-11-21T08:00:00Z', {
      learned: '',
      applied: '',
      objectiveProgress: 'none',
      projectId: 'mp1',
      reactions: [reacted('u8', 'support', '2026-11-21T09:00:00Z')],
    }),
  ],
  feedCollections: [
    { id: 'c1', userId: 'u2', name: 'Testes no front-end', createdAt: '2026-11-04T11:30:00Z' },
    { id: 'c2', userId: 'u2', name: 'Acessibilidade', createdAt: '2026-10-20T18:42:00Z' },
  ],
  feedBookmarks: [{ userId: 'u2', postId: 'p5', createdAt: '2026-11-13T08:00:00Z' }],
  feedComments: [
    {
      id: 'fc1',
      postId: 'p6',
      userId: 'u3',
      body: 'Boa! Eu ainda uso classe nos meus testes. Vou trocar.',
      createdAt: '2026-11-17T12:05:00Z',
      deletedAt: null,
      removal: null,
      editedAt: null,
    },
    {
      id: 'fc2',
      postId: 'p6',
      userId: 'u1',
      body: 'O getByRole também ajuda na acessibilidade: se o teste não acha o botão, o leitor de tela também não acha.',
      createdAt: '2026-11-18T09:30:00Z',
      deletedAt: null,
      removal: null,
      editedAt: null,
    },
  ],
  memberProjects: [
    {
      id: 'mp1',
      userId: 'u9',
      repository: { fullName: 'diego-ramos/fila-zero', url: 'https://github.com/diego-ramos/fila-zero' },
      pitch: 'Comecei o Fila Zero para acabar com a fila na porta da clínica da minha mãe. Hoje três clínicas usam.',
      read: REPOSITORIES['diego-ramos/fila-zero'],
      repositoryStatus: 'available',
      readAt: '2026-11-21T08:00:00Z',
      createdAt: '2026-11-21T08:00:00Z',
      revisions: [],
    },
    {
      id: 'mp2',
      userId: 'u2',
      repository: { fullName: 'ana-souza/caderno-de-estudos', url: 'https://github.com/ana-souza/caderno-de-estudos' },
      pitch: 'Fiz o caderno que eu queria ter quando comecei: anotação por tema e um lembrete para revisar no dia certo.',
      read: REPOSITORIES['ana-souza/caderno-de-estudos'],
      repositoryStatus: 'available',
      readAt: '2026-11-19T20:00:00Z',
      createdAt: '2026-11-19T20:00:00Z',
      revisions: [],
    },
    {
      id: 'mp3',
      userId: 'u8',
      repository: { fullName: 'marina-duarte/acessa-form', url: 'https://github.com/marina-duarte/acessa-form' },
      pitch: 'Componentes de formulário que funcionam com leitor de tela, para usar nos projetos dos squads.',
      read: REPOSITORIES['marina-duarte/acessa-form'],
      repositoryStatus: 'available',
      readAt: '2026-11-16T10:00:00Z',
      createdAt: '2026-11-16T10:00:00Z',
      revisions: [],
    },
  ],
  muralPosts: [
    muralPost({
      id: 'an1',
      kind: 'notice',
      title: 'O Feed agora é a página inicial do Hub',
      body: 'Compartilhe aprendizados e divulgue seus projetos. Para receber retorno sobre um projeto, publique no Showcase.',
      createdAt: '2026-11-18T12:00:00Z',
      pinnedAt: '2026-11-18T12:00:00Z',
    }),
    muralPost({
      id: 'mp1',
      kind: 'news',
      title: 'Projetos pessoais agora aparecem no Feed',
      body: 'Divulgue um repositório seu do GitHub com uma prévia curta. Para receber retorno da comunidade sobre ele, publique no Showcase.',
      linkUrl: '/app?kind=project',
      createdAt: '2026-11-16T15:00:00Z',
    }),
    muralPost({
      id: 'mp2',
      kind: 'application',
      title: 'Candidaturas abertas para o Checkout',
      body: 'Quem já passou no teste de entrada pode se candidatar. O capitão responde toda candidatura com retorno.',
      projectId: 'p1',
      opensAt: '2026-11-24T12:00:00Z',
      closesAt: '2026-12-05T02:59:00Z',
      createdAt: '2026-11-24T12:00:00Z',
    }),
    muralPost({
      id: 'mp3',
      kind: 'event',
      title: 'Live: revisando PRs do squad Loja Comunitária',
      body: 'Revisão ao vivo dos pull requests da semana, com perguntas do chat.',
      startsAt: '2026-12-04T23:00:00Z',
      durationMinutes: 90,
      place: { mode: 'online', platform: 'Twitch', url: 'https://twitch.tv/danielhe4rt' },
      createdAt: '2026-11-25T12:00:00Z',
    }),
    muralPost({
      id: 'mp8',
      kind: 'event',
      title: 'Aulão: do primeiro commit ao pull request',
      body: 'Branch, commit e pull request num repositório da He4rt, do jeito que o teste de entrada pede.',
      startsAt: '2026-12-02T22:30:00Z',
      durationMinutes: 90,
      place: { mode: 'online', platform: 'YouTube', url: 'https://youtube.com/@he4rtdevs' },
      createdAt: '2026-11-27T12:00:00Z',
    }),
    muralPost({
      id: 'mp9',
      kind: 'event',
      title: 'Reunião aberta da comunidade',
      body: 'O que mudou no Hub, o que vem nos squads e espaço para perguntas.',
      startsAt: '2026-12-07T22:00:00Z',
      durationMinutes: 60,
      place: { mode: 'online', platform: 'Discord', url: 'https://discord.gg/he4rt' },
      createdAt: '2026-11-27T13:00:00Z',
    }),
    muralPost({
      id: 'mp4',
      kind: 'event',
      title: 'Workshop: testes com Pest no Laravel',
      body: 'Do primeiro teste ao CI, num projeto pequeno.',
      startsAt: '2026-12-10T22:00:00Z',
      durationMinutes: 120,
      place: { mode: 'online', platform: 'Discord', url: 'https://discord.gg/he4rt' },
      createdAt: '2026-11-26T12:00:00Z',
    }),
    muralPost({
      id: 'mp5',
      kind: 'event',
      title: 'Call de boas-vindas aos novos membros',
      body: 'Como o Hub funciona, do perfil à validação.',
      startsAt: '2026-11-20T23:00:00Z',
      durationMinutes: 60,
      place: { mode: 'online', platform: 'Discord', url: 'https://discord.gg/he4rt' },
      recordingUrl: 'https://youtube.com/@he4rtdevs',
      createdAt: '2026-11-14T12:00:00Z',
    }),
    muralPost({
      id: 'mp6',
      kind: 'application',
      title: 'Candidaturas para o Calendário',
      body: 'Projeto do squad Agenda He4rt.',
      projectId: 'p2',
      opensAt: '2026-08-01T12:00:00Z',
      closesAt: '2026-08-15T02:59:00Z',
      createdAt: '2026-08-01T12:00:00Z',
    }),
    muralPost({
      id: 'mp7',
      kind: 'notice',
      title: 'Regras da comunidade no Hub',
      body: 'As regras do Discord valem aqui também. Publicações ofensivas são removidas com motivo.',
      createdAt: '2026-11-10T12:00:00Z',
      publishAt: null,
      publishedBy: null,
    }),
  ],
  muralReads: [],
  muralNotificationOptOuts: [],
  notificationOptOuts: [],
  activityLog: [],
  staffAchievements: [],
  achievementGrants: [],
  validationNominations: [],
  objectiveCheckIns: [],
  objectiveCheckInDismissals: [],
  reports: [],
  // The group the super admin designated to read reports and requests (04/12): Daniel and Marina.
  reportHandlers: [
    { userId: 'u1', designatedBy: 'u1', designatedAt: '2026-12-04T12:00:00Z' },
    { userId: 'u8', designatedBy: 'u1', designatedAt: '2026-12-04T12:00:00Z' },
  ],
  // A few notices from what the seed already tells, so the bell is not empty after db:fresh.
  notifications: [
    {
      id: 'n1', type: 'captain-invited', notifiableId: 'u6', readAt: '2026-03-02T14:00:00Z', createdAt: '2026-03-02T11:00:00Z',
      data: { title: 'A staff convidou você para ser capitão da Loja Comunitária.', url: '/app/squads/loja-comunitaria' },
    },
    {
      id: 'n2', type: 'application-decided', notifiableId: 'u10', readAt: null, createdAt: '2026-09-03T12:00:00Z',
      data: { title: 'Sua candidatura ao Checkout foi recusada. Leia o retorno do capitão.', url: '/app/squads/applications' },
    },
    {
      id: 'n3', type: 'application-decided', notifiableId: 'u2', readAt: '2026-09-04T09:00:00Z', createdAt: '2026-09-04T08:00:00Z',
      data: { title: 'Sua candidatura ao Checkout foi aceita.', url: '/app/squads/applications' },
    },
    {
      id: 'n4', type: 'delivery-decided', notifiableId: 'u2', readAt: null, createdAt: '2026-10-02T12:00:00Z',
      data: { title: 'Sua entrega "Calcular frete por CEP" foi aceita.', url: '/app/squads/loja-comunitaria' },
    },
  ],
  communitySettings: { whatsappInviteUrl: null, whatsappInviteUpdatedAt: null, whatsappInviteUpdatedBy: null },
  homeBanners: [
    {
      id: 'b1',
      kind: 'notice',
      partner: null,
      text: 'O material do teste de entrada dos squads está publicado.',
      link: { label: 'Ver o teste de entrada', url: '/app/squads/entry-test' },
      active: true,
      createdAt: '2026-11-17T12:00:00Z',
    },
    {
      // Placeholder for layout only: never a real partner in seed data.
      id: 'b2',
      kind: 'partner',
      partner: 'Empresa Exemplo',
      text: 'Anúncio de exemplo de um parceiro da comunidade.',
      link: { label: 'Saiba mais', url: 'https://example.com' },
      active: false,
      createdAt: '2026-11-10T12:00:00Z',
    },
  ],
  events: [],
  profileRevisions: [],
  profiles: [
    {
      userId: 'u2',
      coverImageUrl: null,
      knowledge: [
        { id: 'k1', competency: 'PHP', level: 'intermediate', declaredAt: '2025-03-25', visibility: 'public' },
        { id: 'k2', competency: 'SQL', level: 'basic', declaredAt: '2025-03-25', visibility: 'public' },
        { id: 'k3', competency: 'Laravel', level: 'basic', declaredAt: '2025-11-02', visibility: 'public' },
        { id: 'k4', competency: 'React', level: 'basic', declaredAt: '2026-06-14', visibility: 'community' },
      ],
      learnings: [
        {
          id: 'a1',
          title: 'Fundamentos de PHP',
          description: 'Sintaxe, orientação a objetos e Composer.',
          origin: 'basement',
          completedAt: '2025-05-20',
          url: null,
          visibility: 'public',
        },
        {
          id: 'a2',
          title: 'Laravel do zero',
          description: 'Rotas, Eloquent, filas e testes com Pest.',
          origin: 'basement',
          completedAt: '2025-10-30',
          url: null,
          visibility: 'public',
        },
        {
          id: 'a3',
          title: 'Leitura de "Refatoração", de Martin Fowler',
          description: 'Anotei os padrões que mais uso nos meus projetos.',
          origin: 'member',
          completedAt: '2026-03-08',
          url: null,
          visibility: 'public',
        },
        {
          id: 'a4',
          title: 'Docker para quem desenvolve',
          description: null,
          origin: 'basement',
          completedAt: '2026-07-19',
          url: null,
          visibility: 'private',
        },
        {
          id: 'a5',
          title: 'Git e GitHub: do commit ao pull request',
          description: 'Emitida pela Alura',
          origin: 'member',
          completedAt: '2026-05-12',
          url: 'https://cursos.alura.com.br/certificate/ana-souza/git-github',
          visibility: 'public',
        },
      ],
      experiences: [
        {
          id: 'e1',
          role: 'Analista de suporte técnico',
          organization: 'Provedor de internet regional',
          description: 'Atendimento de nível 2 e scripts em Bash para diagnóstico de conexões.',
          startedAt: '2021-02-01',
          endedAt: '2025-08-31',
          visibility: 'public',
        },
        {
          id: 'e2',
          role: 'Desenvolvedora freelancer',
          organization: 'Projetos próprios',
          description: 'Sites e sistemas pequenos em Laravel para comércios do bairro.',
          startedAt: '2025-09-01',
          endedAt: null,
          visibility: 'public',
        },
      ],
      articles: [
        {
          id: 'r1',
          title: 'Como uma fila no Laravel destravou o checkout de um cliente',
          summary: 'O envio de e-mail travava a compra. O que mudei, o que deu errado e como passei a ler o failed_jobs.',
          url: 'https://dev.to/ana-souza-dev/fila-laravel-checkout',
          source: 'dev.to',
          publishedAt: '2026-08-14',
          visibility: 'public',
        },
        {
          id: 'r2',
          title: 'Pest para quem nunca escreveu um teste',
          summary: 'Testei o cálculo de frete antes de refatorar e encontrei dois bugs antigos.',
          url: 'https://dev.to/ana-souza-dev/pest-primeiros-testes',
          source: 'dev.to',
          publishedAt: '2026-05-10',
          visibility: 'public',
        },
        {
          id: 'r3',
          title: 'Anotações sobre EXPLAIN no MySQL',
          summary: null,
          url: 'https://dev.to/ana-souza-dev/explain-mysql',
          source: 'dev.to',
          publishedAt: '2026-04-22',
          visibility: 'private',
        },
      ],
      evidences: [
        {
          id: 'v1',
          kind: 'pull-request',
          repository: 'ana-souza-dev/loja-bairro',
          ref: '12',
          title: 'Move o envio de e-mail do checkout para uma fila',
          context: 'O checkout travava quando o servidor de e-mail demorava. Movi o envio para uma fila com retry, e a compra deixou de esperar.',
          url: 'https://github.com/ana-souza-dev/loja-bairro/pull/12',
          date: '2026-08-10',
          projectId: null,
          visibility: 'public',
        },
        {
          id: 'v2',
          kind: 'commit',
          repository: 'ana-souza-dev/frete-calc',
          ref: '3f9c2a1',
          title: 'Adiciona testes do cálculo de frete antes da refatoração',
          context: 'Escrevi testes com Pest antes de refatorar o cálculo de frete. Eles acharam dois bugs antigos, que corrigi primeiro.',
          url: 'https://github.com/ana-souza-dev/frete-calc/commit/3f9c2a1',
          date: '2026-05-02',
          projectId: null,
          visibility: 'public',
        },
        {
          id: 'v3',
          kind: 'repository',
          repository: 'ana-souza-dev/scripts-suporte',
          ref: null,
          title: 'Scripts de diagnóstico de conexão',
          context: 'Scripts em Bash que eu criei no suporte para diagnosticar a conexão dos clientes. Foi onde comecei a programar.',
          url: 'https://github.com/ana-souza-dev/scripts-suporte',
          date: '2023-06-15',
          projectId: null,
          visibility: 'public',
        },
        {
          id: 'v4',
          kind: 'commit',
          repository: 'ana-souza-dev/docker-estudos',
          ref: '9b01e7c',
          title: 'Primeiro docker-compose com PHP e MySQL',
          context: 'Ambiente de estudo do curso de Docker.',
          url: 'https://github.com/ana-souza-dev/docker-estudos/commit/9b01e7c',
          date: '2026-07-15',
          projectId: null,
          visibility: 'private',
        },
        {
          id: 'v5',
          kind: 'pull-request',
          repository: 'he4rt/loja-comunitaria',
          ref: '34',
          title: 'Envia os e-mails do pedido por uma fila com retry',
          context: 'Levei para a loja do squad a fila que fiz no checkout de um cliente. Os pedidos não travam mais quando o e-mail falha.',
          url: 'https://github.com/he4rt/loja-comunitaria/pull/34',
          date: '2026-10-18',
          projectId: 'p1',
          visibility: 'public',
        },
      ],
    },
    {
      userId: 'u3',
      coverImageUrl: null,
      knowledge: [{ id: 'k5', competency: 'HTML e CSS', level: 'basic', declaredAt: '2026-10-28', visibility: 'public' }],
      learnings: [],
      experiences: [],
      articles: [],
      evidences: [],
    },
    {
      userId: 'u6',
      coverImageUrl: null,
      knowledge: [],
      learnings: [],
      experiences: [
        {
          id: 'e9',
          role: 'Engenheiro de software',
          organization: 'Empresa Exemplo',
          description: null,
          startedAt: '2022-04-01',
          endedAt: null,
          visibility: 'public',
        },
      ],
      articles: [],
      evidences: [],
    },
  ],
  skillMatrices: [],
  discussions: [
    {
      id: 'project-help-pp1',
      title: 'Como medir as faltas no Fila Zero?',
      category: 'question',
      authorId: 'u9',
      body: 'Quero medir quem falta sem avisar, mas não sei se a consulta de check-in está contando certo. Alguém pode olhar a consulta e o painel de métricas?',
      createdAt: '2026-11-21T08:00:00Z',
      context: { type: 'post', id: 'pp1' },
      replies: [
        {
          id: 'project-comment-fc3', authorId: 'u8',
          body: 'Olhei a consulta: ela conta como falta quem cancelou depois do horário. Vale separar cancelamento tardio de falta.',
          createdAt: '2026-11-21T10:15:00Z',
        },
        {
          id: 'project-comment-fc4', authorId: 'u9',
          body: 'Faz sentido! Vou abrir uma issue para isso. Obrigado, Marina.',
          createdAt: '2026-11-21T11:02:00Z',
        },
      ],
      solvedReplyId: null,
    },
    {
      id: 'project-help-pp3',
      title: 'Como testar o select do Acessa Form com leitor de tela?',
      category: 'question',
      authorId: 'u8',
      body: 'Preciso de alguém que use leitor de tela no dia a dia para testar a mensagem de erro do select.',
      createdAt: '2026-11-16T10:00:00Z',
      context: { type: 'post', id: 'pp3' },
      replies: [],
      solvedReplyId: null,
    },
    {
      id: 't1',
      title: 'Como ser avisada quando a fila do Laravel para?',
      category: 'question',
      authorId: 'u2',
      body: 'Movi os e-mails de um checkout para uma fila com retry e aprendi a olhar a tabela failed_jobs. O que ainda não sei: como descobrir que o worker parou antes de o cliente reclamar. Vocês usam alguma notificação?',
      createdAt: '2026-08-13T14:20:00Z',
      context: { type: 'post', id: 'j1' },
      replies: [
        {
          id: 'r1',
          authorId: 'u6',
          body: 'Para job que falhou, o Queue::failing no AppServiceProvider já resolve: ele recebe o JobFailed e você manda o aviso. Para fila parada, o Horizon tem limite de espera por fila e avisa por e-mail ou Slack quando a espera passa dele.',
          createdAt: '2026-08-13T18:02:00Z',
        },
        {
          id: 'r2',
          authorId: 'u2',
          body: 'Configurei o limite de espera do Horizon em 60 segundos e parei o worker para testar. O aviso chegou em um minuto. Vou registrar isso na trajetória.',
          createdAt: '2026-08-15T11:40:00Z',
        },
      ],
      solvedReplyId: 'r1',
    },
    {
      id: 't2',
      title: 'Como testar a integração com os Correios sem deixar o teste lento?',
      category: 'question',
      authorId: 'u2',
      body: 'Testei o cálculo de frete com Pest e achei dois bugs. Agora quero testar a chamada aos Correios, mas cada teste leva segundos e às vezes a API cai.',
      createdAt: '2026-05-04T21:10:00Z',
      context: { type: 'post', id: 'j2' },
      replies: [
        {
          id: 'r3',
          authorId: 'u7',
          body: 'No Laravel, o Http::fake() devolve uma resposta fixa sem sair para a rede. Guardo uma resposta real dos Correios num arquivo e uso ela no fake.',
          createdAt: '2026-05-06T09:30:00Z',
        },
      ],
      solvedReplyId: null,
    },
    {
      id: 't3',
      title: 'Fila ou evento síncrono para os e-mails do pedido?',
      category: 'technical',
      authorId: 'u6',
      body: 'Antes de começar a entrega dos e-mails, quero alinhar: mandamos na mesma requisição, com evento síncrono, ou já usamos fila? A fila exige worker no ambiente de demonstração.',
      createdAt: '2026-10-10T13:00:00Z',
      context: { type: 'project', id: 'p1' },
      replies: [
        {
          id: 'r4',
          authorId: 'u2',
          body: 'Fila. Num cliente meu o checkout travava quando o servidor de e-mail demorava. O worker roda no mesmo container com o Supervisor.',
          createdAt: '2026-10-10T16:45:00Z',
        },
        {
          id: 'r5',
          authorId: 'u7',
          body: 'Concordo. Só peço uma mensagem na tela dizendo que o e-mail pode levar alguns minutos.',
          createdAt: '2026-10-12T10:05:00Z',
        },
      ],
      solvedReplyId: null,
    },
    {
      id: 't4',
      title: 'Como rodar o projeto localmente no Windows?',
      category: 'question',
      authorId: 'u3',
      body: 'Clonei a loja-comunitaria, mas o docker compose up para no container do PHP com erro de fim de linha no entrypoint.sh. Alguém já passou por isso?',
      createdAt: '2026-11-16T22:15:00Z',
      context: { type: 'project', id: 'p1' },
      replies: [],
      solvedReplyId: null,
    },
    {
      id: 't5',
      title: 'Ideias para o próximo projeto da Loja Comunitária',
      category: 'technical',
      authorId: 'u6',
      body: 'O checkout deve fechar em dezembro. Para o próximo projeto, pensei em um painel para o comerciante acompanhar os pedidos. Outras ideias?',
      createdAt: '2026-11-05T12:00:00Z',
      context: { type: 'squad', id: 's1' },
      replies: [
        {
          id: 'r6',
          authorId: 'u7',
          body: 'Painel faz sentido. Dá para começar só com a lista de pedidos do dia e o status de cada um.',
          createdAt: '2026-11-06T08:20:00Z',
        },
      ],
      solvedReplyId: null,
    },
    {
      id: 't6',
      title: 'Como vocês organizam as anotações de estudo?',
      category: 'learning',
      authorId: 'u1',
      body: 'Vejo muita gente perdendo o que estudou porque as anotações ficam espalhadas. Como vocês guardam o que aprenderam para conseguir mostrar depois?',
      createdAt: '2026-09-20T15:00:00Z',
      context: null,
      replies: [
        {
          id: 'r7',
          authorId: 'u2',
          body: 'Uma nota por coisa que apliquei de verdade: o que aprendi, onde usei e o que ainda não sei. O que não apliquei fica numa lista de estudo, separado.',
          createdAt: '2026-09-21T10:00:00Z',
        },
      ],
      solvedReplyId: null,
    },
  ],
  ...showcaseSeed,
  ...squadsSeed,
}

// The stored hash is what says an account has a password (the API reads it so).
seed.users = seed.users.map((user) => ({ ...user, hasPassword: seed.passwords[user.id] !== undefined }))

// Whoever published in the seed accepted the Showcase guidelines before their first publication.
seed.users = seed.users.map((user) => {
  const first = seed.showcaseProjects
    .filter((p) => p.authorId === user.id && p.publishedAt)
    .map((p) => p.publishedAt as string)
    .sort()[0]
  return first ? { ...user, showcaseGuidelinesAcceptedAt: first } : user
})

/** The seed, also loaded into the API's database. */
export const seedState = seed

/**
 * What the signed-in user can see, as the API sent it (src/mocks/api.ts). Starts as the seed until
 * the first state arrives; reset it from the debug sidebar.
 */
export const db = createStore(seed)

export function useDb<S>(selector: (db: MockDb) => S): S {
  return useStore(db, selector)
}

export function findUser(userId: string): User | undefined {
  return db.get().users.find((user) => user.id === userId)
}

/**
 * Writes a user and recomputes its completeness, like a model observer would.
 * Returns the saved user and whether the profile just reached 100% for the first time.
 */
export function updateUser(userId: string, update: (user: User) => User): { firstComplete: boolean } {
  let firstComplete = false
  db.set((state) => ({
    ...state,
    users: state.users.map((user) => {
      if (user.id !== userId) return user
      const next = withCompleteness(update(user))
      if (next.completeness.percent === 100 && next.profileCompletedAt === null) {
        firstComplete = true
        return { ...next, profileCompletedAt: new Date().toISOString() }
      }
      return next
    }),
  }))
  return { firstComplete }
}

export function newId(): string {
  return crypto.randomUUID().slice(0, 8)
}
