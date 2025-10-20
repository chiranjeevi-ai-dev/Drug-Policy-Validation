import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button.jsx'
import { Input } from '@/components/ui/input.jsx'
import { Label } from '@/components/ui/label.jsx'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card.jsx'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table.jsx'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog.jsx'
import { Plus, Pencil, Trash2, CheckCircle, XCircle, Loader2 } from 'lucide-react'
import { Badge } from '@/components/ui/badge.jsx'

const API_BASE_URL = '/api'

function PolicyList() {
  const [policies, setPolicies] = useState([])
  const [loading, setLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingPolicy, setEditingPolicy] = useState(null)
  const [formData, setFormData] = useState({
    drug_name: '',
    generic_name: '',
    composition: '',
    category: '',
    approved: true
  })
  const [searchTerm, setSearchTerm] = useState('')

  useEffect(() => {
    fetchPolicies()
  }, [])

  const fetchPolicies = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/policies`)
      const data = await response.json()
      if (data.success) {
        setPolicies(data.policies)
      }
    } catch (error) {
      console.error('Failed to fetch policies:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }))
  }

  const handleAdd = () => {
    setEditingPolicy(null)
    setFormData({
      drug_name: '',
      generic_name: '',
      composition: '',
      category: '',
      approved: true
    })
    setDialogOpen(true)
  }

  const handleEdit = (policy) => {
    setEditingPolicy(policy)
    setFormData({
      drug_name: policy.drug_name,
      generic_name: policy.generic_name || '',
      composition: policy.composition,
      category: policy.category || '',
      approved: policy.approved
    })
    setDialogOpen(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    try {
      const url = editingPolicy 
        ? `${API_BASE_URL}/policies/${editingPolicy.id}`
        : `${API_BASE_URL}/policies`
      
      const response = await fetch(url, {
        method: editingPolicy ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })

      const data = await response.json()

      if (response.ok) {
        setDialogOpen(false)
        fetchPolicies()
      } else {
        alert(data.error || 'Failed to save policy')
      }
    } catch (error) {
      alert('Failed to connect to server')
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this policy?')) return

    try {
      const response = await fetch(`${API_BASE_URL}/policies/${id}`, {
        method: 'DELETE'
      })

      if (response.ok) {
        fetchPolicies()
      } else {
        alert('Failed to delete policy')
      }
    } catch (error) {
      alert('Failed to connect to server')
    }
  }

  const filteredPolicies = policies.filter(policy =>
    policy.drug_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (policy.generic_name && policy.generic_name.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (policy.category && policy.category.toLowerCase().includes(searchTerm.toLowerCase()))
  )

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <Card className="shadow-md">
        <CardHeader>
          <div className="flex justify-between items-center">
            <div>
              <CardTitle>Hospital Drug Policies</CardTitle>
              <CardDescription>Manage approved and disapproved drugs</CardDescription>
            </div>
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
              <DialogTrigger asChild>
                <Button onClick={handleAdd} className="flex items-center space-x-2">
                  <Plus className="h-4 w-4" />
                  <span>Add Policy</span>
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>
                    {editingPolicy ? 'Edit Policy' : 'Add New Policy'}
                  </DialogTitle>
                  <DialogDescription>
                    {editingPolicy ? 'Update the drug policy information' : 'Add a new drug to the hospital policy'}
                  </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit}>
                  <div className="grid gap-4 py-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="drug_name">Drug Name *</Label>
                        <Input
                          id="drug_name"
                          name="drug_name"
                          value={formData.drug_name}
                          onChange={handleInputChange}
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="generic_name">Generic Name</Label>
                        <Input
                          id="generic_name"
                          name="generic_name"
                          value={formData.generic_name}
                          onChange={handleInputChange}
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="composition">Composition *</Label>
                      <Input
                        id="composition"
                        name="composition"
                        value={formData.composition}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="category">Category</Label>
                      <Input
                        id="category"
                        name="category"
                        value={formData.category}
                        onChange={handleInputChange}
                      />
                    </div>
                    <div className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        id="approved"
                        name="approved"
                        checked={formData.approved}
                        onChange={handleInputChange}
                        className="h-4 w-4"
                      />
                      <Label htmlFor="approved">Approved</Label>
                    </div>
                  </div>
                  <DialogFooter>
                    <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                      Cancel
                    </Button>
                    <Button type="submit">
                      {editingPolicy ? 'Update' : 'Add'} Policy
                    </Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        <CardContent>
          <div className="mb-4">
            <Input
              placeholder="Search by drug name, generic name, or category..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Drug Name</TableHead>
                  <TableHead>Generic Name</TableHead>
                  <TableHead>Composition</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredPolicies.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center text-muted-foreground">
                      No policies found
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredPolicies.map((policy) => (
                    <TableRow key={policy.id}>
                      <TableCell className="font-medium">{policy.drug_name}</TableCell>
                      <TableCell>{policy.generic_name || '-'}</TableCell>
                      <TableCell className="font-mono text-sm">{policy.composition}</TableCell>
                      <TableCell>{policy.category || '-'}</TableCell>
                      <TableCell>
                        {policy.approved ? (
                          <Badge className="bg-green-100 text-green-800 hover:bg-green-100">
                            <CheckCircle className="h-3 w-3 mr-1" />
                            Approved
                          </Badge>
                        ) : (
                          <Badge variant="destructive">
                            <XCircle className="h-3 w-3 mr-1" />
                            Not Approved
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end space-x-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleEdit(policy)}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDelete(policy.id)}
                          >
                            <Trash2 className="h-4 w-4 text-red-600" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default PolicyList

