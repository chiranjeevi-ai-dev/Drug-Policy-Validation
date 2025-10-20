import { useState } from 'react'
import { Upload, CheckCircle, XCircle, AlertCircle, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button.jsx'
import { Input } from '@/components/ui/input.jsx'
import { Label } from '@/components/ui/label.jsx'
import { Textarea } from '@/components/ui/textarea.jsx'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card.jsx'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert.jsx'

const API_BASE_URL = '/api'

function DrugSubmission() {
  const [formData, setFormData] = useState({
    drug_name: '',
    generic_name: '',
    composition: '',
    manufacturer: '',
    category: '',
    description: ''
  })
  const [file, setFile] = useState(null)
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0]
    if (selectedFile) {
      // Validate file size (5MB)
      if (selectedFile.size > 5 * 1024 * 1024) {
        alert('File size must be less than 5MB')
        return
      }
      // Validate file type
      const allowedTypes = ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png']
      if (!allowedTypes.includes(selectedFile.type)) {
        alert('Only PDF, JPG, and PNG files are allowed')
        return
      }
      setFile(selectedFile)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!formData.drug_name || !formData.composition) {
      alert('Drug name and composition are required')
      return
    }

    setLoading(true)
    setResult(null)

    try {
      const formDataToSend = new FormData()
      Object.keys(formData).forEach(key => {
        formDataToSend.append(key, formData[key])
      })
      if (file) {
        formDataToSend.append('file', file)
      }

      const response = await fetch(`${API_BASE_URL}/submit`, {
        method: 'POST',
        body: formDataToSend
      })

      const data = await response.json()

      if (response.ok) {
        setResult({
          success: true,
          result: data.result,
          remarks: data.remarks
        })
        // Reset form
        setFormData({
          drug_name: '',
          generic_name: '',
          composition: '',
          manufacturer: '',
          category: '',
          description: ''
        })
        setFile(null)
      } else {
        setResult({
          success: false,
          error: data.error || 'An error occurred'
        })
      }
    } catch (error) {
      setResult({
        success: false,
        error: 'Failed to connect to server'
      })
    } finally {
      setLoading(false)
    }
  }

  const getResultIcon = (resultType) => {
    if (resultType === 'Yes') {
      return <CheckCircle className="h-6 w-6 text-green-600" />
    } else if (resultType === 'No') {
      return <XCircle className="h-6 w-6 text-red-600" />
    } else {
      return <AlertCircle className="h-6 w-6 text-yellow-600" />
    }
  }

  const getResultVariant = (resultType) => {
    if (resultType === 'Yes') return 'default'
    if (resultType === 'No') return 'destructive'
    return 'default'
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="text-center space-y-2">
        <h1 className="text-4xl font-bold text-primary">Drug Policy Validation</h1>
        <p className="text-muted-foreground text-lg">
          Submit drug details to verify compliance with hospital policy
        </p>
      </div>

      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle>Drug Information</CardTitle>
          <CardDescription>
            Enter the drug details below. Fields marked with * are required.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="drug_name">Drug Name *</Label>
                <Input
                  id="drug_name"
                  name="drug_name"
                  value={formData.drug_name}
                  onChange={handleInputChange}
                  placeholder="e.g., Paracetamol"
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
                  placeholder="e.g., Acetaminophen"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="composition">Composition *</Label>
                <Input
                  id="composition"
                  name="composition"
                  value={formData.composition}
                  onChange={handleInputChange}
                  placeholder="e.g., C8H9NO2"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="manufacturer">Manufacturer</Label>
                <Input
                  id="manufacturer"
                  name="manufacturer"
                  value={formData.manufacturer}
                  onChange={handleInputChange}
                  placeholder="e.g., ABC Pharma"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="category">Category</Label>
                <Input
                  id="category"
                  name="category"
                  value={formData.category}
                  onChange={handleInputChange}
                  placeholder="e.g., Analgesic"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="file">Supporting Document (Optional)</Label>
                <Input
                  id="file"
                  type="file"
                  onChange={handleFileChange}
                  accept=".pdf,.jpg,.jpeg,.png"
                />
                {file && (
                  <p className="text-sm text-muted-foreground">
                    Selected: {file.name}
                  </p>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description (Optional)</Label>
              <Textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                placeholder="Additional information about the drug..."
                rows={4}
              />
            </div>

            <Button type="submit" disabled={loading} className="w-full" size="lg">
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Validating...
                </>
              ) : (
                <>
                  <CheckCircle className="mr-2 h-4 w-4" />
                  Check Policy Compliance
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>

      {result && (
        <Card className={`shadow-lg border-2 ${
          result.success 
            ? result.result === 'Yes' 
              ? 'border-green-500 bg-green-50' 
              : result.result === 'No'
              ? 'border-red-500 bg-red-50'
              : 'border-yellow-500 bg-yellow-50'
            : 'border-red-500 bg-red-50'
        }`}>
          <CardHeader>
            <div className="flex items-center space-x-3">
              {result.success ? getResultIcon(result.result) : <XCircle className="h-6 w-6 text-red-600" />}
              <CardTitle>
                {result.success ? 'Validation Result' : 'Error'}
              </CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            {result.success ? (
              <div className="space-y-2">
                <div className="text-2xl font-bold">
                  {result.result}
                </div>
                <p className="text-muted-foreground">
                  {result.remarks}
                </p>
              </div>
            ) : (
              <Alert variant="destructive">
                <AlertTitle>Submission Failed</AlertTitle>
                <AlertDescription>{result.error}</AlertDescription>
              </Alert>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  )
}

export default DrugSubmission

