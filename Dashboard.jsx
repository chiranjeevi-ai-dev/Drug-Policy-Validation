import { useState, useEffect } from 'react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs.jsx'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card.jsx'
import PolicyList from './PolicyList'
import SubmissionList from './SubmissionList'
import Statistics from './Statistics'

function Dashboard() {
  return (
    <div className="space-y-6">
      <div className="text-center space-y-2">
        <h1 className="text-4xl font-bold text-primary">Admin Dashboard</h1>
        <p className="text-muted-foreground text-lg">
          Manage drug policies, view submissions, and analyze compliance statistics
        </p>
      </div>

      <Tabs defaultValue="statistics" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="statistics">Statistics</TabsTrigger>
          <TabsTrigger value="policies">Drug Policies</TabsTrigger>
          <TabsTrigger value="submissions">Submissions</TabsTrigger>
        </TabsList>

        <TabsContent value="statistics" className="space-y-4">
          <Statistics />
        </TabsContent>

        <TabsContent value="policies" className="space-y-4">
          <PolicyList />
        </TabsContent>

        <TabsContent value="submissions" className="space-y-4">
          <SubmissionList />
        </TabsContent>
      </Tabs>
    </div>
  )
}

export default Dashboard

