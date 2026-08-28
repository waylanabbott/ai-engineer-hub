"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Loader2,
  Send,
  Copy,
  Check,
  Trash2,
  Mail,
  Clock,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import { createInvite, revokeInvite } from "@/lib/actions/invites";

type Invite = {
  id: string;
  email: string;
  role: string;
  token: string;
  used: boolean;
  created_at: string;
  expires_at: string;
};

function getStatus(invite: Invite): "pending" | "accepted" | "expired" {
  if (invite.used) return "accepted";
  if (new Date(invite.expires_at) < new Date()) return "expired";
  return "pending";
}

function StatusBadge({ status }: { status: "pending" | "accepted" | "expired" }) {
  switch (status) {
    case "pending":
      return (
        <Badge variant="outline" className="gap-1 border-status-submitted/30 text-status-submitted">
          <Clock className="h-3 w-3" />
          Pending
        </Badge>
      );
    case "accepted":
      return (
        <Badge variant="outline" className="gap-1 border-status-approved/30 text-status-approved">
          <CheckCircle2 className="h-3 w-3" />
          Accepted
        </Badge>
      );
    case "expired":
      return (
        <Badge variant="outline" className="gap-1 border-destructive/30 text-destructive">
          <XCircle className="h-3 w-3" />
          Expired
        </Badge>
      );
  }
}

export function InvitesClient({ invites: initialInvites }: { invites: Invite[] }) {
  const [invites, setInvites] = useState(initialInvites);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("engineer");
  const [isPending, startTransition] = useTransition();
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [copiedToken, setCopiedToken] = useState<string | null>(null);
  const [revokingId, setRevokingId] = useState<string | null>(null);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMessage(null);

    startTransition(async () => {
      const result = await createInvite(email, role);

      if (result.error) {
        setMessage({ type: "error", text: result.error });
        return;
      }

      const signupUrl = `${window.location.origin}/signup?token=${result.token}`;

      // Refresh invites list by adding new one optimistically
      setInvites((prev) => [
        {
          id: crypto.randomUUID(),
          email: email.toLowerCase().trim(),
          role,
          token: result.token!,
          used: false,
          created_at: new Date().toISOString(),
          expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
        },
        ...prev,
      ]);

      await navigator.clipboard.writeText(signupUrl);
      setMessage({
        type: "success",
        text: "Invite created! Signup link copied to clipboard.",
      });
      setEmail("");
    });
  }

  function handleCopyLink(token: string) {
    const signupUrl = `${window.location.origin}/signup?token=${token}`;
    navigator.clipboard.writeText(signupUrl);
    setCopiedToken(token);
    setTimeout(() => setCopiedToken(null), 2000);
  }

  function handleRevoke(inviteId: string) {
    setRevokingId(inviteId);
    startTransition(async () => {
      const result = await revokeInvite(inviteId);
      if (result.error) {
        setMessage({ type: "error", text: result.error });
      } else {
        setInvites((prev) => prev.filter((inv) => inv.id !== inviteId));
      }
      setRevokingId(null);
    });
  }

  const pending = invites.filter((i) => getStatus(i) === "pending");
  const others = invites.filter((i) => getStatus(i) !== "pending");

  return (
    <div className="space-y-8">
      {/* Create invite form */}
      <div className="glass-card rounded-2xl p-6">
        <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-4">
          Send New Invite
        </h2>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4 sm:flex-row sm:items-end">
          <div className="flex-1 space-y-2">
            <label
              htmlFor="invite-email"
              className="text-xs font-medium uppercase tracking-widest text-muted-foreground"
            >
              Email address
            </label>
            <Input
              id="invite-email"
              type="email"
              placeholder="engineer@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="h-11"
            />
          </div>
          <div className="w-full sm:w-40 space-y-2">
            <label className="text-xs font-medium uppercase tracking-widest text-muted-foreground">
              Role
            </label>
            <Select value={role} onValueChange={(v) => setRole(v ?? "engineer")}>
              <SelectTrigger className="h-11 w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="engineer">Engineer</SelectItem>
                <SelectItem value="admin">Admin</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Button
            type="submit"
            disabled={isPending}
            className="h-11 gap-2 bg-david-red hover:bg-david-red-light text-white shadow-lg shadow-david-red/20 transition-all"
          >
            {isPending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Sending...
              </>
            ) : (
              <>
                <Send className="h-4 w-4" />
                Send invite
              </>
            )}
          </Button>
        </form>

        {message && (
          <div
            className={`mt-4 rounded-lg p-3 text-sm ${
              message.type === "error"
                ? "bg-destructive/10 text-destructive"
                : "bg-status-approved/10 text-status-approved"
            }`}
          >
            {message.text}
          </div>
        )}
      </div>

      {/* Pending invites */}
      {pending.length > 0 && (
        <div>
          <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-4">
            Pending Invites ({pending.length})
          </h2>
          <div className="space-y-2">
            {pending.map((invite) => (
              <div
                key={invite.id}
                className="glass-card rounded-xl p-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-status-submitted/10 shrink-0">
                    <Mail className="h-4 w-4 text-status-submitted" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate">{invite.email}</p>
                    <p className="text-xs text-muted-foreground">
                      Expires{" "}
                      {new Date(invite.expires_at).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 sm:shrink-0">
                  <StatusBadge status="pending" />
                  <Badge variant="secondary" className="capitalize">
                    {invite.role}
                  </Badge>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => handleCopyLink(invite.token)}
                    title="Copy signup link"
                  >
                    {copiedToken === invite.token ? (
                      <Check className="h-3.5 w-3.5 text-status-approved" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-destructive hover:text-destructive/80 hover:bg-destructive/10"
                    onClick={() => handleRevoke(invite.id)}
                    disabled={revokingId === invite.id}
                    title="Revoke invite"
                  >
                    {revokingId === invite.id ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Trash2 className="h-3.5 w-3.5" />
                    )}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* History */}
      {others.length > 0 && (
        <div>
          <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-4">
            History
          </h2>
          <div className="space-y-2">
            {others.map((invite) => {
              const status = getStatus(invite);
              return (
                <div
                  key={invite.id}
                  className="glass-card rounded-xl p-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between opacity-60"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`flex h-9 w-9 items-center justify-center rounded-full shrink-0 ${
                        status === "accepted"
                          ? "bg-status-approved/10"
                          : "bg-destructive/10"
                      }`}
                    >
                      <Mail
                        className={`h-4 w-4 ${
                          status === "accepted"
                            ? "text-status-approved"
                            : "text-destructive"
                        }`}
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium truncate">{invite.email}</p>
                      <p className="text-xs text-muted-foreground">
                        {status === "accepted" ? "Joined" : "Expired"}{" "}
                        {new Date(
                          status === "accepted"
                            ? invite.created_at
                            : invite.expires_at
                        ).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 sm:shrink-0">
                    <StatusBadge status={status} />
                    <Badge variant="secondary" className="capitalize">
                      {invite.role}
                    </Badge>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Empty state */}
      {invites.length === 0 && (
        <div className="glass-card rounded-2xl border-dashed p-12 text-center">
          <Mail className="h-8 w-8 text-muted-foreground mx-auto mb-3" />
          <p className="text-sm text-muted-foreground">
            No invites sent yet. Use the form above to invite your first engineer.
          </p>
        </div>
      )}
    </div>
  );
}
