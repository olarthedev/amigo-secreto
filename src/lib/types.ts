export type EventRow = {
  id: 1;
  draw_at: string;
  clue_start_date: string;
  status: "open" | "drawn";
};

export type ParticipantRow = {
  id: string;
  access_token: string;
  full_name: string;
  completed: boolean;
  created_at: string;
};

export type WishRow = {
  participant_id: string;
  position: number;
  title: string;
  link: string | null;
};

export type ClueRow = {
  participant_id: string;
  position: number;
  text: string;
};

export type AssignmentRow = {
  giver_id: string;
  receiver_id: string;
};

export type AdminAuditRow = {
  id: number;
  action: string;
  created_at: string;
};

/** Forma devuelta por la función RPC my_mission(): nunca lleva id, nombre ni token del destinatario. */
export type MissionResult =
  | { ready: false }
  | {
      ready: true;
      wishes: { position: number; title: string; link: string | null }[];
      clues: (
        | { position: number; open: true; text: string }
        | { position: number; open: false; unlocksOn: string }
      )[];
    };

export type Database = {
  public: {
    Tables: {
      event: {
        Row: EventRow;
        Insert: Partial<EventRow> & Pick<EventRow, "draw_at" | "clue_start_date">;
        Update: Partial<EventRow>;
        Relationships: [];
      };
      participants: {
        Row: ParticipantRow;
        Insert: Partial<ParticipantRow> & Pick<ParticipantRow, "access_token" | "full_name">;
        Update: Partial<ParticipantRow>;
        Relationships: [];
      };
      wishes: {
        Row: WishRow;
        Insert: WishRow;
        Update: Partial<WishRow>;
        Relationships: [];
      };
      clues: {
        Row: ClueRow;
        Insert: ClueRow;
        Update: Partial<ClueRow>;
        Relationships: [];
      };
      assignments: {
        Row: AssignmentRow;
        Insert: AssignmentRow;
        Update: Partial<AssignmentRow>;
        Relationships: [];
      };
      admin_audit: {
        Row: AdminAuditRow;
        Insert: Pick<AdminAuditRow, "action">;
        Update: Partial<AdminAuditRow>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      run_draw: { Args: Record<string, never>; Returns: void };
      my_mission: { Args: { p_token: string }; Returns: MissionResult };
      reset_event: { Args: Record<string, never>; Returns: void };
    };
  };
};
