import { useState } from 'react';
import { motion } from 'framer-motion';
import { Link, Navigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ACCLogo } from '@/components/landing/ACCLogo';
import { LanguageSwitcher } from '@/components/LanguageSwitcher';
import { useAdmin } from '@/hooks/useAdmin';
import { useAuth } from '@/hooks/useAuth';
import { 
  Shield, Users, Music, BarChart3, Settings, Loader2, 
  Trash2, UserCheck, UserX, ChevronDown, Eye, Ban
} from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';

export default function AdminDashboard() {
  const { user, loading: authLoading } = useAuth();
  const { 
    isAdmin, 
    stats, 
    statsLoading, 
    users, 
    usersLoading, 
    demos, 
    demosLoading,
    assignRole,
    removeRole,
    updateDemoStatus,
    deleteDemo,
    isAssigningRole,
    isUpdatingDemo
  } = useAdmin();

  if (authLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-accent" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/auth/login" replace />;
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-4">
        <div className="text-center">
          <Shield className="w-16 h-16 text-destructive mx-auto mb-4" />
          <h1 className="font-display text-2xl text-foreground mb-2">Access Denied</h1>
          <p className="text-muted-foreground mb-4">You don't have admin privileges.</p>
          <Button variant="outline" asChild>
            <Link to="/">Go Home</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 glass border-b border-border/50">
        <div className="container flex items-center justify-between h-16 px-4">
          <div className="flex items-center gap-4">
            <ACCLogo size="sm" variant="dark" />
            <Badge variant="outline" className="bg-accent/10 text-accent border-accent/30">
              <Shield className="w-3 h-3 mr-1" />
              Admin
            </Badge>
          </div>
          <div className="flex items-center gap-4">
            <LanguageSwitcher />
            <Button variant="outline" size="sm" asChild>
              <Link to="/">Exit Admin</Link>
            </Button>
          </div>
        </div>
      </header>

      <div className="container max-w-6xl mx-auto px-4 py-8">
        {/* Stats Overview */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8"
        >
          {statsLoading ? (
            Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="bg-card rounded-xl p-6 border border-border animate-pulse">
                <div className="h-4 bg-muted rounded w-1/2 mb-2" />
                <div className="h-8 bg-muted rounded w-1/3" />
              </div>
            ))
          ) : (
            <>
              <div className="bg-card rounded-xl p-6 border border-border">
                <div className="flex items-center gap-2 mb-2">
                  <Users className="w-5 h-5 text-accent" />
                  <span className="text-sm text-muted-foreground">Total Users</span>
                </div>
                <p className="text-3xl font-bold text-foreground">{stats?.totalUsers || 0}</p>
              </div>
              <div className="bg-card rounded-xl p-6 border border-border">
                <div className="flex items-center gap-2 mb-2">
                  <Music className="w-5 h-5 text-primary" />
                  <span className="text-sm text-muted-foreground">Total Demos</span>
                </div>
                <p className="text-3xl font-bold text-foreground">{stats?.totalDemos || 0}</p>
              </div>
              <div className="bg-card rounded-xl p-6 border border-border">
                <div className="flex items-center gap-2 mb-2">
                  <BarChart3 className="w-5 h-5 text-secondary" />
                  <span className="text-sm text-muted-foreground">Total Votes</span>
                </div>
                <p className="text-3xl font-bold text-foreground">{stats?.totalVotes || 0}</p>
              </div>
              <div className="bg-card rounded-xl p-6 border border-border">
                <div className="flex items-center gap-2 mb-2">
                  <Settings className="w-5 h-5 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">Live Events</span>
                </div>
                <p className="text-3xl font-bold text-foreground">{stats?.totalEvents || 0}</p>
              </div>
            </>
          )}
        </motion.div>

        {/* Tabs */}
        <Tabs defaultValue="users" className="space-y-6">
          <TabsList className="grid w-full grid-cols-2 md:w-auto md:inline-grid">
            <TabsTrigger value="users" className="gap-2">
              <Users className="w-4 h-4" />
              User Management
            </TabsTrigger>
            <TabsTrigger value="content" className="gap-2">
              <Music className="w-4 h-4" />
              Content Management
            </TabsTrigger>
          </TabsList>

          {/* Users Tab */}
          <TabsContent value="users">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="bg-card rounded-xl border border-border overflow-hidden"
            >
              <div className="p-4 border-b border-border">
                <h3 className="font-semibold text-foreground">All Users</h3>
                <p className="text-sm text-muted-foreground">Manage user roles and permissions</p>
              </div>
              
              {usersLoading ? (
                <div className="p-8 text-center">
                  <Loader2 className="w-6 h-6 animate-spin mx-auto text-muted-foreground" />
                </div>
              ) : (
                <div className="divide-y divide-border">
                  {users?.map((u) => (
                    <div key={u.id} className="p-4 flex items-center justify-between hover:bg-muted/30 transition-colors">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-full bg-accent/10 flex items-center justify-center">
                          <Users className="w-5 h-5 text-accent" />
                        </div>
                        <div>
                          <p className="font-medium text-foreground">{u.display_name || 'Unnamed User'}</p>
                          <div className="flex items-center gap-2">
                            {u.user_roles?.map((r: any) => (
                              <Badge key={r.role} variant="outline" className="text-xs">
                                {r.role}
                              </Badge>
                            ))}
                            {u.is_creator && <Badge className="text-xs bg-accent/20 text-accent">Creator</Badge>}
                          </div>
                        </div>
                      </div>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm" disabled={isAssigningRole}>
                            Actions <ChevronDown className="w-4 h-4 ml-1" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => assignRole({ userId: u.user_id, role: 'admin' })}>
                            <UserCheck className="w-4 h-4 mr-2" />
                            Make Admin
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => assignRole({ userId: u.user_id, role: 'moderator' })}>
                            <Shield className="w-4 h-4 mr-2" />
                            Make Moderator
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => removeRole({ userId: u.user_id, role: 'admin' })}>
                            <UserX className="w-4 h-4 mr-2" />
                            Remove Admin
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  ))}
                  {(!users || users.length === 0) && (
                    <div className="p-8 text-center text-muted-foreground">No users found</div>
                  )}
                </div>
              )}
            </motion.div>
          </TabsContent>

          {/* Content Tab */}
          <TabsContent value="content">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="bg-card rounded-xl border border-border overflow-hidden"
            >
              <div className="p-4 border-b border-border">
                <h3 className="font-semibold text-foreground">All Demos</h3>
                <p className="text-sm text-muted-foreground">Review and moderate content</p>
              </div>
              
              {demosLoading ? (
                <div className="p-8 text-center">
                  <Loader2 className="w-6 h-6 animate-spin mx-auto text-muted-foreground" />
                </div>
              ) : (
                <div className="divide-y divide-border">
                  {demos?.map((demo) => (
                    <div key={demo.id} className="p-4 flex items-center justify-between hover:bg-muted/30 transition-colors">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                          <Music className="w-5 h-5 text-primary" />
                        </div>
                        <div>
                          <p className="font-medium text-foreground">{demo.title}</p>
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <span>{demo.vote_count || 0} votes</span>
                            <span>•</span>
                            <Badge variant="outline" className="text-xs">{demo.status}</Badge>
                            {demo.genre && <Badge className="text-xs">{demo.genre}</Badge>}
                          </div>
                        </div>
                      </div>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm" disabled={isUpdatingDemo}>
                            Actions <ChevronDown className="w-4 h-4 ml-1" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => updateDemoStatus({ demoId: demo.id, status: 'in_voting' })}>
                            <Eye className="w-4 h-4 mr-2" />
                            Approve for Voting
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => updateDemoStatus({ demoId: demo.id, status: 'rejected' })}>
                            <Ban className="w-4 h-4 mr-2" />
                            Reject
                          </DropdownMenuItem>
                          <DropdownMenuItem 
                            onClick={() => deleteDemo(demo.id)}
                            className="text-destructive focus:text-destructive"
                          >
                            <Trash2 className="w-4 h-4 mr-2" />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  ))}
                  {(!demos || demos.length === 0) && (
                    <div className="p-8 text-center text-muted-foreground">No demos found</div>
                  )}
                </div>
              )}
            </motion.div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
