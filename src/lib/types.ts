export type Case = {
  id: string;
  ref: string;
  created_at: Date;
  ready_at: Date | null;
  incident_on: string | null;
  bought_via: "outlet" | "delivery" | "packaged" | null;
  product_name: string | null;
  batch_no: string | null;
  problems: string[];
  narrative: string | null;
  told_business: "no" | "no_reply" | "refused" | "offered" | null;
  told_note: string | null;
  biz_name: string | null;
  biz_address: string | null;
  biz_city: string | null;
  biz_state: string | null;
  biz_pincode: string | null;
  fssai_no: string | null;
  platform: string | null;
  bill_no: string | null;
  amount_paise: number | null;
  name: string | null;
  phone: string | null;
  email: string | null;
  address: string | null;
  relief: string[];
  parent_name: string | null;
  relation: "son" | "daughter" | "wife" | "child" | null;
  age: number | null;
  commission_place: string | null;
};

export type EvidenceKind = "food" | "bill" | "outlet" | "other";
export type Evidence = { id: string; kind: EvidenceKind; storage_key: string; mime: string; bytes: number };

export type Authority = "nch" | "fssai";
export type Filing = { id: string; authority: Authority; docket: string; filed_on: string };

export type OutcomeEvent = {
  id: string;
  filing_id: string;
  kind: "no_reply" | "reply" | "result";
  happened_on: string;
  replied_by: "business" | "authority" | null;
  fixed: "yes" | "partly" | "no" | "stopped" | null;
  remedy: string | null;
  amount_paise: number | null;
  note: string | null;
};
