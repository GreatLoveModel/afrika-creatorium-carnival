import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Heart, Send, Copy, Check, Mail, Link2, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useBloomInvites } from '@/hooks/useBloomInvites';
import { useAuth } from '@/hooks/useAuth';
import { NavLink } from '@/components/NavLink';

export default function BloomInvite() {
  const { code } = useParams();
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const { invites, loading, createInvite, getInviteByCode, acceptInvite, generateShareLink } = useBloomInvites();
  
  const [connectionName, setConnectionName] = useState('');
  const [recipientEmail, setRecipientEmail] = useState('');
  const [createdInvite, setCreatedInvite] = useState<{ code: string; link: string } | null>(null);
  const [copied, setCopied] = useState(false);
  const [pendingInvite, setPendingInvite] = useState<{ sender_id: string; connection_name?: string } | null>(null);
  const [isAccepting, setIsAccepting] = useState(false);

  useEffect(() => {
    if (code) {
      checkInvite(code);
    }
  }, [code]);

  const checkInvite = async (inviteCode: string) => {
    const result = await getInviteByCode(inviteCode);
    if (result.success && result.invite) {
      setPendingInvite(result.invite);
    }
  };

  const handleCreateInvite = async (withEmail: boolean) => {
    const result = await createInvite(
      connectionName || 'My Connection',
      withEmail ? recipientEmail : undefined
    );
    
    if (result.success && result.invite) {
      const link = generateShareLink(result.invite.invite_code);
      setCreatedInvite({ code: result.invite.invite_code, link });
      setConnectionName('');
      setRecipientEmail('');
    }
  };

  const handleAcceptInvite = async () => {
    if (!code) return;
    setIsAccepting(true);
    const result = await acceptInvite(code);
    if (result.success) {
      navigate('/connect-bloom');
    }
    setIsAccepting(false);
  };

  const copyToClipboard = () => {
    if (createdInvite) {
      navigator.clipboard.writeText(createdInvite.link);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-pulse text-muted-foreground">Loading...</div>
      </div>
    );
  }

  // Accept invite view
  if (code && pendingInvite) {
    return (
      <div className="min-h-screen bg-background">
        <header className="border-b border-border bg-card/50 backdrop-blur-sm">
          <div className="container mx-auto px-4 py-4">
            <NavLink to="/" className="font-display text-xl font-medium text-foreground">
              ACC
            </NavLink>
          </div>
        </header>

        <main className="container mx-auto px-4 py-16 max-w-md">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center"
          >
            <div className="mb-8">
              <div className="w-20 h-20 mx-auto bg-gradient-to-br from-pink-500 to-rose-500 rounded-full flex items-center justify-center mb-4 pulse-connection">
                <Heart className="h-10 w-10 text-white" />
              </div>
              <h1 className="font-display text-3xl font-bold mb-2">You're Invited!</h1>
              <p className="text-muted-foreground">
                Someone wants to share their heartbeat with you through Connect Bloom
              </p>
            </div>

            <Card>
              <CardContent className="pt-6">
                {pendingInvite.connection_name && (
                  <p className="text-lg mb-4">
                    Connection: <span className="font-medium">{pendingInvite.connection_name}</span>
                  </p>
                )}
                
                {user ? (
                  <Button
                    onClick={handleAcceptInvite}
                    disabled={isAccepting}
                    className="w-full bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600"
                  >
                    {isAccepting ? 'Connecting...' : 'Accept Connection'}
                  </Button>
                ) : (
                  <div className="space-y-3">
                    <p className="text-sm text-muted-foreground mb-4">
                      Sign up or log in to accept this connection
                    </p>
                    <Button
                      onClick={() => navigate(`/auth/signup?redirect=/connect-bloom/invite/${code}`)}
                      className="w-full"
                    >
                      Sign Up
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => navigate(`/auth/login?redirect=/connect-bloom/invite/${code}`)}
                      className="w-full"
                    >
                      Log In
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        </main>
      </div>
    );
  }

  // Create invite view
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card/50 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <NavLink to="/" className="font-display text-xl font-medium text-foreground">
            ACC
          </NavLink>
          <NavLink to="/connect-bloom">Back to Bloom</NavLink>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-2xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-8"
        >
          <div className="text-center">
            <h1 className="font-display text-4xl font-bold mb-4">Invite Someone Special</h1>
            <p className="text-muted-foreground">
              Create a connection invite to share your heartbeat through Connect Bloom
            </p>
          </div>

          {/* Create Invite Form */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                Create New Connection
              </CardTitle>
              <CardDescription>
                Give your connection a name and choose how to invite them
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="connection-name">Connection Name</Label>
                <Input
                  id="connection-name"
                  placeholder="e.g., My Partner, Best Friend"
                  value={connectionName}
                  onChange={(e) => setConnectionName(e.target.value)}
                  className="mt-1"
                />
              </div>

              <div className="grid md:grid-cols-2 gap-4 pt-4">
                {/* Email Invite */}
                <Card className="border-dashed">
                  <CardContent className="pt-4 space-y-3">
                    <div className="flex items-center gap-2 text-primary">
                      <Mail className="h-5 w-5" />
                      <span className="font-medium">Email Invite</span>
                    </div>
                    <Input
                      type="email"
                      placeholder="their@email.com"
                      value={recipientEmail}
                      onChange={(e) => setRecipientEmail(e.target.value)}
                    />
                    <Button
                      onClick={() => handleCreateInvite(true)}
                      disabled={!recipientEmail}
                      className="w-full"
                    >
                      <Send className="h-4 w-4 mr-2" />
                      Send Email Invite
                    </Button>
                  </CardContent>
                </Card>

                {/* Link Invite */}
                <Card className="border-dashed">
                  <CardContent className="pt-4 space-y-3">
                    <div className="flex items-center gap-2 text-accent">
                      <Link2 className="h-5 w-5" />
                      <span className="font-medium">Shareable Link</span>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Generate a link to share via any messaging app
                    </p>
                    <Button
                      onClick={() => handleCreateInvite(false)}
                      variant="outline"
                      className="w-full"
                    >
                      Generate Link
                    </Button>
                  </CardContent>
                </Card>
              </div>
            </CardContent>
          </Card>

          {/* Created Invite Display */}
          {createdInvite && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <Card className="border-green-500/50 bg-green-500/5">
                <CardContent className="pt-6">
                  <div className="flex items-center gap-2 text-green-600 mb-4">
                    <Check className="h-5 w-5" />
                    <span className="font-medium">Invite Created!</span>
                  </div>
                  <div className="flex gap-2">
                    <Input
                      value={createdInvite.link}
                      readOnly
                      className="font-mono text-sm"
                    />
                    <Button onClick={copyToClipboard} variant="outline">
                      {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                    </Button>
                  </div>
                  <p className="text-sm text-muted-foreground mt-2">
                    This link expires in 7 days
                  </p>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* Pending Invites */}
          {invites.filter(i => i.status === 'pending').length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Pending Invites</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {invites.filter(i => i.status === 'pending').map((invite) => (
                    <div
                      key={invite.id}
                      className="flex items-center justify-between p-3 rounded-lg bg-muted/50"
                    >
                      <div>
                        <p className="font-medium">{invite.connection_name || 'Unnamed Connection'}</p>
                        <p className="text-sm text-muted-foreground">
                          {invite.recipient_email || 'Link invite'}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-muted-foreground">
                          Expires {new Date(invite.expires_at).toLocaleDateString()}
                        </p>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            navigator.clipboard.writeText(generateShareLink(invite.invite_code));
                          }}
                        >
                          <Copy className="h-3 w-3 mr-1" />
                          Copy Link
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </motion.div>
      </main>
    </div>
  );
}
