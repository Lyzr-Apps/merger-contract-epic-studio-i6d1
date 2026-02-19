'use client'

import React, { useState, useCallback, useRef } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { useLyzrAgentEvents } from '@/lib/lyzrAgentEvents'
import { AgentActivityPanel } from '@/components/AgentActivityPanel'
import { copyToClipboard } from '@/lib/clipboard'
import { cn } from '@/lib/utils'

import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Switch } from '@/components/ui/switch'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from '@/components/ui/accordion'
import { Skeleton } from '@/components/ui/skeleton'

import {
  Loader2, FileText, Download, Building2, Users, BarChart3,
  BookOpen, Briefcase, Shield, Target, Edit, Eye, Search,
  Copy, Check, AlertCircle, ArrowRight, ArrowLeft, Globe,
  Zap, TrendingUp, Layout
} from 'lucide-react'

// ---- Constants ----
const RESEARCH_COORDINATOR_ID = '699746f2953ca8351f0efee8'
const PLAYBOOK_GENERATOR_ID = '6997470525cb8c28e05428f4'

// ---- TypeScript Interfaces ----
interface CompanyData {
  name: string
  industry: string
  size: string
  revenue: string
  revenueGrowth: string
  profitMargins: string
  debtStructure: string
  keyFinancials: string
  leadershipTeam: string
  deptStructure: string
  employeeCount: string
  coreSystems: string
  itInfrastructure: string
  digitalMaturity: string
  cultureDescription: string
  employeeEngagement: string
  culturalTraits: string
  complianceStatus: string
  regulatoryRequirements: string
  pendingIssues: string
  shortTermGoals: string
  longTermVision: string
  mergerObjectives: string
}

interface ResearchData {
  executive_summary: string
  company_profiles: string
  financial_analysis: string
  academic_literature_review: string
  management_model_recommendations: string
  sector_analysis: string
  risk_factors: string
  preliminary_recommendations: string
}

interface PlaybookData {
  executive_summary: string
  people_integration_plan: string
  process_alignment: string
  technology_consolidation: string
  financial_roadmap: string
  management_framework: string
  decision_trees: string
  implementation_timeline: string
  risk_register: string
  appendices: string
}

type ScreenType = 'intake' | 'research' | 'playbook'

// ---- Empty company factory ----
function emptyCompany(): CompanyData {
  return {
    name: '', industry: '', size: '', revenue: '',
    revenueGrowth: '', profitMargins: '', debtStructure: '', keyFinancials: '',
    leadershipTeam: '', deptStructure: '', employeeCount: '',
    coreSystems: '', itInfrastructure: '', digitalMaturity: '',
    cultureDescription: '', employeeEngagement: '', culturalTraits: '',
    complianceStatus: '', regulatoryRequirements: '', pendingIssues: '',
    shortTermGoals: '', longTermVision: '', mergerObjectives: '',
  }
}

// ---- Sample data factories ----
function sampleCompanyA(): CompanyData {
  return {
    name: 'Meridian Health Systems',
    industry: 'Healthcare / Hospital Networks',
    size: '12,500 employees',
    revenue: '$4.2 billion',
    revenueGrowth: '8.5% YoY',
    profitMargins: '12.3% operating margin',
    debtStructure: 'Long-term debt of $1.8B, primarily through senior secured notes maturing 2028-2032. Debt-to-equity ratio of 0.65.',
    keyFinancials: 'EBITDA: $620M. Free cash flow: $340M. Current ratio: 1.8. Working capital: $890M.',
    leadershipTeam: 'CEO: Dr. Sarah Mitchell\nCFO: James Park\nCOO: Linda Torres\nCMO: Dr. Raj Patel',
    deptStructure: 'Clinical Operations, Finance, IT, HR, Marketing, Research & Development, Compliance',
    employeeCount: 'Clinical: 7,200\nAdministrative: 3,100\nIT: 1,200\nResearch: 1,000',
    coreSystems: 'Epic EHR, SAP ERP, Salesforce CRM, Workday HCM',
    itInfrastructure: 'Hybrid cloud (AWS + on-prem data centers). 85% systems modernized. HIPAA-compliant infrastructure.',
    digitalMaturity: 'Advanced - telehealth platform serving 500K patients annually, AI-driven diagnostics in pilot.',
    cultureDescription: 'Patient-first, innovation-driven culture with emphasis on clinical excellence and continuous improvement.',
    employeeEngagement: '78% engagement score (Gallup). Strong physician satisfaction ratings. Low nursing turnover (12%).',
    culturalTraits: 'Collaborative, research-oriented, community-focused, technology-forward',
    complianceStatus: 'Full HIPAA, HITECH, and state-level compliance. Joint Commission accredited.',
    regulatoryRequirements: 'FTC antitrust review required. State Certificate of Need in 3 states. CMS participation agreements.',
    pendingIssues: 'Minor OSHA citation under remediation. One pending malpractice case (routine).',
    shortTermGoals: 'Expand telehealth to 15 new markets. Reduce readmission rates by 5%. Launch AI diagnostics program.',
    longTermVision: 'Become the leading integrated health network in the Eastern US by 2030.',
    mergerObjectives: 'Geographic expansion, technology synergies, shared clinical research capabilities.',
  }
}

function sampleCompanyB(): CompanyData {
  return {
    name: 'Pacific Wellness Group',
    industry: 'Healthcare / Outpatient & Specialty Clinics',
    size: '6,800 employees',
    revenue: '$2.1 billion',
    revenueGrowth: '11.2% YoY',
    profitMargins: '15.1% operating margin',
    debtStructure: 'Conservative leverage: $480M long-term debt. Debt-to-equity ratio of 0.35. Revolving credit facility of $200M.',
    keyFinancials: 'EBITDA: $380M. Free cash flow: $220M. Current ratio: 2.1. Working capital: $510M.',
    leadershipTeam: 'CEO: Mark Henderson\nCFO: Angela Wu\nCTO: David Okafor\nCHRO: Maria Santos',
    deptStructure: 'Outpatient Services, Specialty Clinics, Digital Health, Finance, HR, IT, Quality Assurance',
    employeeCount: 'Clinical: 3,800\nAdministrative: 1,500\nIT: 800\nDigital Health: 700',
    coreSystems: 'Cerner EHR, Oracle ERP, HubSpot CRM, BambooHR',
    itInfrastructure: 'Cloud-native (GCP). Microservices architecture. 95% cloud adoption. HIPAA-compliant.',
    digitalMaturity: 'Very advanced - proprietary patient engagement app (2M users), ML-driven care pathways.',
    cultureDescription: 'Entrepreneurial, patient-empowerment focused, data-driven decision making, agile methodology.',
    employeeEngagement: '82% engagement score. Known for flexible work arrangements. Industry-leading benefits package.',
    culturalTraits: 'Innovative, fast-moving, patient-empowered, data-first, startup mentality',
    complianceStatus: 'Full HIPAA compliance. HITRUST CSF certified. SOC 2 Type II for digital health platform.',
    regulatoryRequirements: 'State licensing in 8 states. FDA clearance for 2 digital health devices. DEA registration.',
    pendingIssues: 'None significant. Clean compliance record.',
    shortTermGoals: 'Launch 20 new specialty clinics. Scale digital health platform to 5M users. Enter 3 new states.',
    longTermVision: 'Redefine outpatient care through technology-enabled, patient-centric delivery models.',
    mergerObjectives: 'Access to hospital network, shared research infrastructure, enhanced payer negotiation leverage.',
  }
}

// ---- Markdown Renderer ----
function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) =>
    i % 2 === 1 ? (
      <strong key={i} className="font-semibold">{part}</strong>
    ) : (
      <React.Fragment key={i}>{part}</React.Fragment>
    )
  )
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-2">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### '))
          return <h4 key={i} className="font-semibold text-sm mt-3 mb-1 text-foreground">{line.slice(4)}</h4>
        if (line.startsWith('## '))
          return <h3 key={i} className="font-semibold text-base mt-3 mb-1 text-foreground">{line.slice(3)}</h3>
        if (line.startsWith('# '))
          return <h2 key={i} className="font-bold text-lg mt-4 mb-2 text-foreground">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* '))
          return <li key={i} className="ml-4 list-disc text-sm text-foreground/90">{formatInline(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line))
          return <li key={i} className="ml-4 list-decimal text-sm text-foreground/90">{formatInline(line.replace(/^\d+\.\s/, ''))}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm text-foreground/90 leading-relaxed">{formatInline(line)}</p>
      })}
    </div>
  )
}

// ---- ErrorBoundary ----
class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button
              onClick={() => this.setState({ hasError: false, error: '' })}
              className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm"
            >
              Try again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// ---- Nav Item ----
function NavItem({
  icon: Icon,
  label,
  active,
  onClick,
  disabled,
  badge,
}: {
  icon: React.ElementType
  label: string
  active: boolean
  onClick: () => void
  disabled?: boolean
  badge?: string
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={cn(
        'w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-all duration-200 text-sm',
        active
          ? 'bg-primary text-primary-foreground shadow-md'
          : 'text-foreground/70 hover:bg-secondary hover:text-foreground',
        disabled && 'opacity-40 cursor-not-allowed'
      )}
    >
      <Icon className="h-4 w-4 shrink-0" />
      <span className="font-medium tracking-wide">{label}</span>
      {badge && (
        <Badge variant="secondary" className="ml-auto text-[10px] px-1.5 py-0.5">{badge}</Badge>
      )}
    </button>
  )
}

// ---- Company Intake Form ----
function CompanyIntakeForm({
  title,
  data,
  onChange,
  icon: Icon,
}: {
  title: string
  data: CompanyData
  onChange: (field: keyof CompanyData, value: string) => void
  icon: React.ElementType
}) {
  return (
    <Card className="border-border/50 bg-card shadow-sm">
      <CardHeader className="pb-4">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
            <Icon className="h-5 w-5 text-primary" />
          </div>
          <div>
            <CardTitle className="text-lg font-serif tracking-wide">{title}</CardTitle>
            <CardDescription className="text-xs">Enter company details for analysis</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <Accordion type="multiple" defaultValue={['profile']} className="space-y-2">
          <AccordionItem value="profile" className="border border-border/30 rounded-lg px-4">
            <AccordionTrigger className="text-sm font-medium py-3">
              <div className="flex items-center gap-2">
                <Building2 className="h-4 w-4 text-primary/70" />
                Company Profile
              </div>
            </AccordionTrigger>
            <AccordionContent className="space-y-3 pb-4">
              <div>
                <Label className="text-xs text-muted-foreground">Company Name *</Label>
                <Input placeholder="e.g. Acme Healthcare" value={data.name} onChange={(e) => onChange('name', e.target.value)} className="mt-1 bg-background border-input" />
              </div>
              <div>
                <Label className="text-xs text-muted-foreground">Industry</Label>
                <Input placeholder="e.g. Healthcare / Hospital Networks" value={data.industry} onChange={(e) => onChange('industry', e.target.value)} className="mt-1 bg-background border-input" />
              </div>
              <div>
                <Label className="text-xs text-muted-foreground">Size / Employees</Label>
                <Input placeholder="e.g. 10,000 employees" value={data.size} onChange={(e) => onChange('size', e.target.value)} className="mt-1 bg-background border-input" />
              </div>
              <div>
                <Label className="text-xs text-muted-foreground">Annual Revenue</Label>
                <Input placeholder="e.g. $4.2 billion" value={data.revenue} onChange={(e) => onChange('revenue', e.target.value)} className="mt-1 bg-background border-input" />
              </div>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="financials" className="border border-border/30 rounded-lg px-4">
            <AccordionTrigger className="text-sm font-medium py-3">
              <div className="flex items-center gap-2">
                <BarChart3 className="h-4 w-4 text-primary/70" />
                Financial Details
              </div>
            </AccordionTrigger>
            <AccordionContent className="space-y-3 pb-4">
              <div>
                <Label className="text-xs text-muted-foreground">Revenue Growth %</Label>
                <Input placeholder="e.g. 8.5% YoY" value={data.revenueGrowth} onChange={(e) => onChange('revenueGrowth', e.target.value)} className="mt-1 bg-background border-input" />
              </div>
              <div>
                <Label className="text-xs text-muted-foreground">Profit Margins</Label>
                <Input placeholder="e.g. 12.3% operating margin" value={data.profitMargins} onChange={(e) => onChange('profitMargins', e.target.value)} className="mt-1 bg-background border-input" />
              </div>
              <div>
                <Label className="text-xs text-muted-foreground">Debt Structure</Label>
                <Textarea placeholder="Describe debt structure..." value={data.debtStructure} onChange={(e) => onChange('debtStructure', e.target.value)} className="mt-1 bg-background border-input min-h-[80px]" />
              </div>
              <div>
                <Label className="text-xs text-muted-foreground">Key Financial Metrics</Label>
                <Textarea placeholder="EBITDA, free cash flow, etc." value={data.keyFinancials} onChange={(e) => onChange('keyFinancials', e.target.value)} className="mt-1 bg-background border-input min-h-[80px]" />
              </div>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="org" className="border border-border/30 rounded-lg px-4">
            <AccordionTrigger className="text-sm font-medium py-3">
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-primary/70" />
                Organizational Structure
              </div>
            </AccordionTrigger>
            <AccordionContent className="space-y-3 pb-4">
              <div>
                <Label className="text-xs text-muted-foreground">Leadership Team</Label>
                <Textarea placeholder="Key leaders and roles..." value={data.leadershipTeam} onChange={(e) => onChange('leadershipTeam', e.target.value)} className="mt-1 bg-background border-input min-h-[80px]" />
              </div>
              <div>
                <Label className="text-xs text-muted-foreground">Department Structure</Label>
                <Textarea placeholder="Major departments..." value={data.deptStructure} onChange={(e) => onChange('deptStructure', e.target.value)} className="mt-1 bg-background border-input min-h-[80px]" />
              </div>
              <div>
                <Label className="text-xs text-muted-foreground">Employee Count by Division</Label>
                <Textarea placeholder="Breakdown by division..." value={data.employeeCount} onChange={(e) => onChange('employeeCount', e.target.value)} className="mt-1 bg-background border-input min-h-[80px]" />
              </div>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="tech" className="border border-border/30 rounded-lg px-4">
            <AccordionTrigger className="text-sm font-medium py-3">
              <div className="flex items-center gap-2">
                <Zap className="h-4 w-4 text-primary/70" />
                Technology Stack
              </div>
            </AccordionTrigger>
            <AccordionContent className="space-y-3 pb-4">
              <div>
                <Label className="text-xs text-muted-foreground">Core Systems</Label>
                <Textarea placeholder="EHR, ERP, CRM systems..." value={data.coreSystems} onChange={(e) => onChange('coreSystems', e.target.value)} className="mt-1 bg-background border-input min-h-[80px]" />
              </div>
              <div>
                <Label className="text-xs text-muted-foreground">IT Infrastructure</Label>
                <Textarea placeholder="Cloud, on-prem, hybrid..." value={data.itInfrastructure} onChange={(e) => onChange('itInfrastructure', e.target.value)} className="mt-1 bg-background border-input min-h-[80px]" />
              </div>
              <div>
                <Label className="text-xs text-muted-foreground">Digital Maturity Assessment</Label>
                <Textarea placeholder="Digital capabilities..." value={data.digitalMaturity} onChange={(e) => onChange('digitalMaturity', e.target.value)} className="mt-1 bg-background border-input min-h-[80px]" />
              </div>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="culture" className="border border-border/30 rounded-lg px-4">
            <AccordionTrigger className="text-sm font-medium py-3">
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-primary/70" />
                Culture & People
              </div>
            </AccordionTrigger>
            <AccordionContent className="space-y-3 pb-4">
              <div>
                <Label className="text-xs text-muted-foreground">Culture Description</Label>
                <Textarea placeholder="Organizational culture..." value={data.cultureDescription} onChange={(e) => onChange('cultureDescription', e.target.value)} className="mt-1 bg-background border-input min-h-[80px]" />
              </div>
              <div>
                <Label className="text-xs text-muted-foreground">Employee Engagement</Label>
                <Textarea placeholder="Engagement scores, satisfaction..." value={data.employeeEngagement} onChange={(e) => onChange('employeeEngagement', e.target.value)} className="mt-1 bg-background border-input min-h-[80px]" />
              </div>
              <div>
                <Label className="text-xs text-muted-foreground">Key Cultural Traits</Label>
                <Textarea placeholder="Core cultural traits..." value={data.culturalTraits} onChange={(e) => onChange('culturalTraits', e.target.value)} className="mt-1 bg-background border-input min-h-[80px]" />
              </div>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="compliance" className="border border-border/30 rounded-lg px-4">
            <AccordionTrigger className="text-sm font-medium py-3">
              <div className="flex items-center gap-2">
                <Shield className="h-4 w-4 text-primary/70" />
                Compliance & Regulatory
              </div>
            </AccordionTrigger>
            <AccordionContent className="space-y-3 pb-4">
              <div>
                <Label className="text-xs text-muted-foreground">Compliance Status</Label>
                <Textarea placeholder="Current compliance certifications..." value={data.complianceStatus} onChange={(e) => onChange('complianceStatus', e.target.value)} className="mt-1 bg-background border-input min-h-[80px]" />
              </div>
              <div>
                <Label className="text-xs text-muted-foreground">Regulatory Requirements</Label>
                <Textarea placeholder="Regulatory requirements for merger..." value={data.regulatoryRequirements} onChange={(e) => onChange('regulatoryRequirements', e.target.value)} className="mt-1 bg-background border-input min-h-[80px]" />
              </div>
              <div>
                <Label className="text-xs text-muted-foreground">Pending Issues</Label>
                <Textarea placeholder="Any pending compliance issues..." value={data.pendingIssues} onChange={(e) => onChange('pendingIssues', e.target.value)} className="mt-1 bg-background border-input min-h-[80px]" />
              </div>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="strategy" className="border border-border/30 rounded-lg px-4">
            <AccordionTrigger className="text-sm font-medium py-3">
              <div className="flex items-center gap-2">
                <Target className="h-4 w-4 text-primary/70" />
                Strategic Goals
              </div>
            </AccordionTrigger>
            <AccordionContent className="space-y-3 pb-4">
              <div>
                <Label className="text-xs text-muted-foreground">Short-term Goals</Label>
                <Textarea placeholder="Goals for next 12-18 months..." value={data.shortTermGoals} onChange={(e) => onChange('shortTermGoals', e.target.value)} className="mt-1 bg-background border-input min-h-[80px]" />
              </div>
              <div>
                <Label className="text-xs text-muted-foreground">Long-term Vision</Label>
                <Textarea placeholder="5-10 year vision..." value={data.longTermVision} onChange={(e) => onChange('longTermVision', e.target.value)} className="mt-1 bg-background border-input min-h-[80px]" />
              </div>
              <div>
                <Label className="text-xs text-muted-foreground">Merger Objectives</Label>
                <Textarea placeholder="What this merger should achieve..." value={data.mergerObjectives} onChange={(e) => onChange('mergerObjectives', e.target.value)} className="mt-1 bg-background border-input min-h-[80px]" />
              </div>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </CardContent>
    </Card>
  )
}

// ---- Research Loading Skeleton ----
function ResearchSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 mb-6">
        <Loader2 className="h-5 w-5 animate-spin text-primary" />
        <p className="text-sm text-muted-foreground font-medium">Researching companies, academic literature, and management models...</p>
      </div>
      <Skeleton className="h-32 w-full rounded-lg" />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Skeleton className="h-24 rounded-lg" />
        <Skeleton className="h-24 rounded-lg" />
      </div>
      <Skeleton className="h-40 w-full rounded-lg" />
      <Skeleton className="h-28 w-full rounded-lg" />
    </div>
  )
}

// ---- Playbook Loading Skeleton ----
function PlaybookSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 mb-6">
        <Loader2 className="h-5 w-5 animate-spin text-primary" />
        <p className="text-sm text-muted-foreground font-medium">Generating merger implementation playbook...</p>
      </div>
      <Skeleton className="h-8 w-3/4 rounded-lg" />
      <Skeleton className="h-48 w-full rounded-lg" />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Skeleton className="h-32 rounded-lg" />
        <Skeleton className="h-32 rounded-lg" />
      </div>
      <Skeleton className="h-40 w-full rounded-lg" />
    </div>
  )
}

// ---- Playbook TOC Section config ----
const PLAYBOOK_SECTIONS = [
  { key: 'executive_summary', label: 'Executive Summary', icon: FileText },
  { key: 'people_integration_plan', label: 'People Integration Plan', icon: Users },
  { key: 'process_alignment', label: 'Process Alignment', icon: Layout },
  { key: 'technology_consolidation', label: 'Technology Consolidation', icon: Zap },
  { key: 'financial_roadmap', label: 'Financial Roadmap', icon: TrendingUp },
  { key: 'management_framework', label: 'Management Framework', icon: Briefcase },
  { key: 'decision_trees', label: 'Decision Trees', icon: Target },
  { key: 'implementation_timeline', label: 'Implementation Timeline', icon: BarChart3 },
  { key: 'risk_register', label: 'Risk Register', icon: Shield },
  { key: 'appendices', label: 'Appendices', icon: BookOpen },
] as const

// ---- Main Page Component ----
export default function Page() {
  // Screen state
  const [currentScreen, setCurrentScreen] = useState<ScreenType>('intake')
  const [sampleDataOn, setSampleDataOn] = useState(false)

  // Intake state
  const [companyA, setCompanyA] = useState<CompanyData>(emptyCompany())
  const [companyB, setCompanyB] = useState<CompanyData>(emptyCompany())

  // Research state
  const [researchData, setResearchData] = useState<ResearchData | null>(null)
  const [researchLoading, setResearchLoading] = useState(false)
  const [researchError, setResearchError] = useState<string | null>(null)
  const [userNotes, setUserNotes] = useState('')

  // Playbook state
  const [playbookData, setPlaybookData] = useState<PlaybookData | null>(null)
  const [playbookLoading, setPlaybookLoading] = useState(false)
  const [playbookError, setPlaybookError] = useState<string | null>(null)
  const [pdfUrl, setPdfUrl] = useState<string | null>(null)
  const [editMode, setEditMode] = useState(false)
  const [editablePlaybook, setEditablePlaybook] = useState<Record<string, string>>({})
  const [activeSection, setActiveSection] = useState('executive_summary')

  // Agent tracking
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)
  const [sessionId, setSessionId] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)

  // Agent events
  const agentEvents = useLyzrAgentEvents(sessionId)

  // Section refs for scrolling
  const sectionRefs = useRef<Record<string, HTMLDivElement | null>>({})

  // Sample data toggle
  const handleSampleToggle = useCallback((checked: boolean) => {
    setSampleDataOn(checked)
    if (checked) {
      setCompanyA(sampleCompanyA())
      setCompanyB(sampleCompanyB())
    } else {
      setCompanyA(emptyCompany())
      setCompanyB(emptyCompany())
    }
  }, [])

  // Company field updaters
  const updateCompanyA = useCallback((field: keyof CompanyData, value: string) => {
    setCompanyA(prev => ({ ...prev, [field]: value }))
  }, [])

  const updateCompanyB = useCallback((field: keyof CompanyData, value: string) => {
    setCompanyB(prev => ({ ...prev, [field]: value }))
  }, [])

  // Build company description string
  const buildCompanyDescription = useCallback((label: string, data: CompanyData): string => {
    const lines = [
      `Name: ${data.name}`,
      `Industry: ${data.industry}`,
      `Size: ${data.size}`,
      `Annual Revenue: ${data.revenue}`,
      `Revenue Growth: ${data.revenueGrowth}`,
      `Profit Margins: ${data.profitMargins}`,
      `Debt Structure: ${data.debtStructure}`,
      `Key Financial Metrics: ${data.keyFinancials}`,
      `Leadership Team: ${data.leadershipTeam}`,
      `Department Structure: ${data.deptStructure}`,
      `Employee Count by Division: ${data.employeeCount}`,
      `Core Systems: ${data.coreSystems}`,
      `IT Infrastructure: ${data.itInfrastructure}`,
      `Digital Maturity: ${data.digitalMaturity}`,
      `Culture Description: ${data.cultureDescription}`,
      `Employee Engagement: ${data.employeeEngagement}`,
      `Key Cultural Traits: ${data.culturalTraits}`,
      `Compliance Status: ${data.complianceStatus}`,
      `Regulatory Requirements: ${data.regulatoryRequirements}`,
      `Pending Issues: ${data.pendingIssues}`,
      `Short-term Goals: ${data.shortTermGoals}`,
      `Long-term Vision: ${data.longTermVision}`,
      `Merger Objectives: ${data.mergerObjectives}`,
    ]
    return `${label}:\n${lines.filter(l => { const val = l.split(': ').slice(1).join(': '); return val.trim().length > 0; }).join('\n')}`
  }, [])

  // Research flow
  const runResearch = useCallback(async () => {
    setResearchLoading(true)
    setResearchError(null)
    setActiveAgentId(RESEARCH_COORDINATOR_ID)
    agentEvents.setProcessing(true)

    const message = `Research these two merging companies comprehensively:\n\n${buildCompanyDescription('COMPANY A', companyA)}\n\n${buildCompanyDescription('COMPANY B', companyB)}\n\nProvide comprehensive research covering company profiles, financials, academic literature on mergers in this sector, management models, sector analysis, risk factors, and preliminary recommendations.`

    const result = await callAIAgent(message, RESEARCH_COORDINATOR_ID)

    if (result?.session_id) {
      setSessionId(result.session_id)
    }

    if (result?.success && result?.response?.status === 'success') {
      const rd = result.response.result as ResearchData
      setResearchData(rd)
      setCurrentScreen('research')
    } else {
      setResearchError(result?.response?.message || result?.error || 'Research failed. Please try again.')
    }

    setResearchLoading(false)
    setActiveAgentId(null)
    agentEvents.setProcessing(false)
  }, [companyA, companyB, agentEvents, buildCompanyDescription])

  // Playbook flow
  const generatePlaybook = useCallback(async () => {
    if (!researchData) return

    setPlaybookLoading(true)
    setPlaybookError(null)
    setActiveAgentId(PLAYBOOK_GENERATOR_ID)
    agentEvents.setProcessing(true)

    const message = `Generate a comprehensive merger implementation playbook based on the following research:\n\nEXECUTIVE SUMMARY:\n${researchData?.executive_summary ?? ''}\n\nCOMPANY PROFILES:\n${researchData?.company_profiles ?? ''}\n\nFINANCIAL ANALYSIS:\n${researchData?.financial_analysis ?? ''}\n\nACADEMIC LITERATURE:\n${researchData?.academic_literature_review ?? ''}\n\nMANAGEMENT MODELS:\n${researchData?.management_model_recommendations ?? ''}\n\nSECTOR ANALYSIS:\n${researchData?.sector_analysis ?? ''}\n\nRISK FACTORS:\n${researchData?.risk_factors ?? ''}\n\nPRELIMINARY RECOMMENDATIONS:\n${researchData?.preliminary_recommendations ?? ''}\n\nUSER NOTES & ADJUSTMENTS:\n${userNotes || 'None provided.'}\n\nCreate a complete merger playbook with decision trees, timelines, and actionable recommendations.`

    const result = await callAIAgent(message, PLAYBOOK_GENERATOR_ID)

    if (result?.session_id) {
      setSessionId(result.session_id)
    }

    if (result?.success && result?.response?.status === 'success') {
      const pd = result.response.result as PlaybookData
      setPlaybookData(pd)
      setEditablePlaybook({
        executive_summary: pd?.executive_summary ?? '',
        people_integration_plan: pd?.people_integration_plan ?? '',
        process_alignment: pd?.process_alignment ?? '',
        technology_consolidation: pd?.technology_consolidation ?? '',
        financial_roadmap: pd?.financial_roadmap ?? '',
        management_framework: pd?.management_framework ?? '',
        decision_trees: pd?.decision_trees ?? '',
        implementation_timeline: pd?.implementation_timeline ?? '',
        risk_register: pd?.risk_register ?? '',
        appendices: pd?.appendices ?? '',
      })
      // Check for PDF
      const artifactFiles = result?.module_outputs?.artifact_files
      if (Array.isArray(artifactFiles) && artifactFiles.length > 0) {
        setPdfUrl(artifactFiles[0]?.file_url ?? null)
      }
      setCurrentScreen('playbook')
    } else {
      setPlaybookError(result?.response?.message || result?.error || 'Playbook generation failed. Please try again.')
    }

    setPlaybookLoading(false)
    setActiveAgentId(null)
    agentEvents.setProcessing(false)
  }, [researchData, userNotes, agentEvents])

  // Copy handler
  const handleCopy = useCallback(async (text: string) => {
    const success = await copyToClipboard(text)
    if (success) {
      setCopied(true)
      const timer = setTimeout(() => setCopied(false), 2000)
      return () => clearTimeout(timer)
    }
  }, [])

  // Scroll to section
  const scrollToSection = useCallback((key: string) => {
    setActiveSection(key)
    const el = sectionRefs.current[key]
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }, [])

  // Check if intake is valid
  const intakeValid = companyA.name.trim().length > 0 && companyB.name.trim().length > 0

  // Research tab config
  const researchTabs = [
    { key: 'company_profiles', label: 'Company Profiles', icon: Building2 },
    { key: 'financial_analysis', label: 'Financial Analysis', icon: BarChart3 },
    { key: 'academic_literature_review', label: 'Academic Literature', icon: BookOpen },
    { key: 'management_model_recommendations', label: 'Management Models', icon: Briefcase },
    { key: 'sector_analysis', label: 'Sector Analysis', icon: Globe },
    { key: 'risk_factors', label: 'Risk Factors', icon: Shield },
  ]

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-background text-foreground font-serif">
        <div className="flex h-screen overflow-hidden">
          {/* ---- Left Sidebar ---- */}
          <aside className="w-64 shrink-0 bg-card border-r border-border/30 flex flex-col">
            {/* Logo */}
            <div className="p-6 border-b border-border/20">
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 rounded-lg bg-primary flex items-center justify-center">
                  <Briefcase className="h-5 w-5 text-primary-foreground" />
                </div>
                <div>
                  <h1 className="text-base font-bold tracking-wide text-foreground">MergerAdvisor</h1>
                  <p className="text-[10px] text-muted-foreground tracking-widest uppercase">Pro Edition</p>
                </div>
              </div>
            </div>

            {/* Navigation */}
            <nav className="flex-1 p-4 space-y-2">
              <p className="text-[10px] text-muted-foreground uppercase tracking-widest mb-3 px-2">Workflow</p>
              <NavItem
                icon={FileText}
                label="Intake"
                active={currentScreen === 'intake'}
                onClick={() => setCurrentScreen('intake')}
                badge="1"
              />
              <NavItem
                icon={Search}
                label="Research Review"
                active={currentScreen === 'research'}
                onClick={() => setCurrentScreen('research')}
                disabled={!researchData && !researchLoading}
                badge="2"
              />
              <NavItem
                icon={BookOpen}
                label="Playbook"
                active={currentScreen === 'playbook'}
                onClick={() => setCurrentScreen('playbook')}
                disabled={!playbookData && !playbookLoading}
                badge="3"
              />
            </nav>

            {/* Agent Status */}
            <div className="p-4 border-t border-border/20">
              <p className="text-[10px] text-muted-foreground uppercase tracking-widest mb-3">Agents</p>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <div className={cn('h-2 w-2 rounded-full', activeAgentId === RESEARCH_COORDINATOR_ID ? 'bg-amber-500 animate-pulse' : researchData ? 'bg-green-500' : 'bg-muted-foreground/30')} />
                  <span className="text-xs text-foreground/80 truncate">Research Coordinator</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className={cn('h-2 w-2 rounded-full', activeAgentId === PLAYBOOK_GENERATOR_ID ? 'bg-amber-500 animate-pulse' : playbookData ? 'bg-green-500' : 'bg-muted-foreground/30')} />
                  <span className="text-xs text-foreground/80 truncate">Playbook Generator</span>
                </div>
              </div>
            </div>
          </aside>

          {/* ---- Main Content ---- */}
          <main className="flex-1 flex flex-col overflow-hidden">
            {/* Top Bar */}
            <header className="h-14 border-b border-border/30 bg-card flex items-center justify-between px-6 shrink-0">
              <div className="flex items-center gap-3">
                <h2 className="text-sm font-semibold tracking-wide text-foreground">
                  {currentScreen === 'intake' && 'Company Intake Dashboard'}
                  {currentScreen === 'research' && 'Research Review'}
                  {currentScreen === 'playbook' && 'Merger Playbook'}
                </h2>
                {currentScreen === 'intake' && (
                  <Badge variant="secondary" className="text-[10px]">Step 1 of 3</Badge>
                )}
                {currentScreen === 'research' && (
                  <Badge variant="secondary" className="text-[10px]">Step 2 of 3</Badge>
                )}
                {currentScreen === 'playbook' && (
                  <Badge variant="secondary" className="text-[10px]">Step 3 of 3</Badge>
                )}
              </div>
              <div className="flex items-center gap-3">
                <Label htmlFor="sample-toggle" className="text-xs text-muted-foreground cursor-pointer">Sample Data</Label>
                <Switch
                  id="sample-toggle"
                  checked={sampleDataOn}
                  onCheckedChange={handleSampleToggle}
                />
              </div>
            </header>

            {/* Content Area */}
            <div className="flex-1 overflow-y-auto">
              {/* ======== SCREEN 1: INTAKE ======== */}
              {currentScreen === 'intake' && (
                <div className="p-6 max-w-7xl mx-auto">
                  <div className="mb-6">
                    <h3 className="text-xl font-bold font-serif tracking-wide text-foreground">Merger Research Intake</h3>
                    <p className="text-sm text-muted-foreground mt-1">Enter details for both companies. At minimum, provide company names to begin research.</p>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <CompanyIntakeForm
                      title="Company A"
                      data={companyA}
                      onChange={updateCompanyA}
                      icon={Building2}
                    />
                    <CompanyIntakeForm
                      title="Company B"
                      data={companyB}
                      onChange={updateCompanyB}
                      icon={Globe}
                    />
                  </div>

                  {/* Error message */}
                  {researchError && (
                    <div className="mt-6 flex items-center gap-2 p-4 bg-destructive/10 text-destructive rounded-lg border border-destructive/20">
                      <AlertCircle className="h-4 w-4 shrink-0" />
                      <p className="text-sm">{researchError}</p>
                    </div>
                  )}

                  {/* Action Bar */}
                  <div className="mt-8 flex items-center justify-between">
                    <p className="text-xs text-muted-foreground">
                      {!intakeValid ? 'Enter both company names to proceed' : 'Ready to begin research'}
                    </p>
                    <Button
                      size="lg"
                      disabled={!intakeValid || researchLoading}
                      onClick={runResearch}
                      className="px-8 font-medium tracking-wide"
                    >
                      {researchLoading ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Researching...
                        </>
                      ) : (
                        <>
                          Run Merger Research
                          <ArrowRight className="ml-2 h-4 w-4" />
                        </>
                      )}
                    </Button>
                  </div>

                  {/* Loading skeleton */}
                  {researchLoading && (
                    <div className="mt-8">
                      <ResearchSkeleton />
                    </div>
                  )}
                </div>
              )}

              {/* ======== SCREEN 2: RESEARCH REVIEW ======== */}
              {currentScreen === 'research' && (
                <div className="flex h-full">
                  {/* Main research content */}
                  <div className="flex-1 p-6 overflow-y-auto">
                    {researchLoading ? (
                      <ResearchSkeleton />
                    ) : researchData ? (
                      <div className="max-w-4xl mx-auto space-y-6">
                        {/* Executive Summary Banner */}
                        <Card className="bg-primary/5 border-primary/20">
                          <CardHeader className="pb-3">
                            <div className="flex items-center gap-2">
                              <FileText className="h-4 w-4 text-primary" />
                              <CardTitle className="text-base font-serif">Executive Summary</CardTitle>
                              <Badge className="ml-auto text-[10px]">Complete</Badge>
                            </div>
                          </CardHeader>
                          <CardContent>
                            <ScrollArea className="max-h-[300px]">
                              {renderMarkdown(researchData?.executive_summary ?? '')}
                            </ScrollArea>
                          </CardContent>
                        </Card>

                        {/* Research Tabs */}
                        <Tabs defaultValue="company_profiles" className="w-full">
                          <TabsList className="w-full flex flex-wrap h-auto gap-1 bg-muted/50 p-1">
                            {researchTabs.map((tab) => {
                              const TabIcon = tab.icon
                              return (
                                <TabsTrigger
                                  key={tab.key}
                                  value={tab.key}
                                  className="text-xs flex items-center gap-1.5 px-3 py-2"
                                >
                                  <TabIcon className="h-3 w-3" />
                                  {tab.label}
                                </TabsTrigger>
                              )
                            })}
                          </TabsList>

                          {researchTabs.map((tab) => {
                            const TabIcon = tab.icon
                            return (
                              <TabsContent key={tab.key} value={tab.key}>
                                <Card className="border-border/50">
                                  <CardHeader className="pb-3">
                                    <div className="flex items-center justify-between">
                                      <div className="flex items-center gap-2">
                                        <TabIcon className="h-4 w-4 text-primary" />
                                        <CardTitle className="text-base font-serif">{tab.label}</CardTitle>
                                      </div>
                                      <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => handleCopy((researchData as Record<string, string>)?.[tab.key] ?? '')}
                                        className="h-8 px-2"
                                      >
                                        {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                                      </Button>
                                    </div>
                                  </CardHeader>
                                  <CardContent>
                                    <ScrollArea className="max-h-[500px]">
                                      {renderMarkdown((researchData as Record<string, string>)?.[tab.key] ?? '')}
                                    </ScrollArea>
                                  </CardContent>
                                </Card>
                              </TabsContent>
                            )
                          })}
                        </Tabs>

                        {/* Preliminary Recommendations */}
                        <Card className="border-primary/20 bg-primary/5">
                          <CardHeader className="pb-3">
                            <div className="flex items-center gap-2">
                              <Target className="h-4 w-4 text-primary" />
                              <CardTitle className="text-base font-serif">Preliminary Recommendations</CardTitle>
                            </div>
                          </CardHeader>
                          <CardContent>
                            <ScrollArea className="max-h-[300px]">
                              {renderMarkdown(researchData?.preliminary_recommendations ?? '')}
                            </ScrollArea>
                          </CardContent>
                        </Card>

                        {/* Playbook error */}
                        {playbookError && (
                          <div className="flex items-center gap-2 p-4 bg-destructive/10 text-destructive rounded-lg border border-destructive/20">
                            <AlertCircle className="h-4 w-4 shrink-0" />
                            <p className="text-sm">{playbookError}</p>
                          </div>
                        )}

                        {/* Action bar */}
                        <div className="flex items-center justify-between pt-4">
                          <Button variant="ghost" onClick={() => setCurrentScreen('intake')} className="text-sm">
                            <ArrowLeft className="mr-2 h-4 w-4" />
                            Back to Intake
                          </Button>
                          <Button
                            size="lg"
                            disabled={playbookLoading}
                            onClick={generatePlaybook}
                            className="px-8 font-medium tracking-wide"
                          >
                            {playbookLoading ? (
                              <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Generating Playbook...
                              </>
                            ) : (
                              <>
                                Generate Merger Playbook
                                <ArrowRight className="ml-2 h-4 w-4" />
                              </>
                            )}
                          </Button>
                        </div>

                        {playbookLoading && (
                          <div className="mt-4">
                            <PlaybookSkeleton />
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="flex flex-col items-center justify-center h-full text-center">
                        <Search className="h-12 w-12 text-muted-foreground/30 mb-4" />
                        <p className="text-muted-foreground text-sm">No research data yet. Run research from the Intake screen.</p>
                        <Button variant="outline" className="mt-4" onClick={() => setCurrentScreen('intake')}>
                          Go to Intake
                        </Button>
                      </div>
                    )}
                  </div>

                  {/* Right sidebar: Notes */}
                  {researchData && (
                    <aside className="w-72 shrink-0 border-l border-border/30 bg-card p-4 flex flex-col">
                      <div className="flex items-center gap-2 mb-4">
                        <Edit className="h-4 w-4 text-primary" />
                        <h3 className="text-sm font-semibold tracking-wide">Analyst Notes</h3>
                      </div>
                      <p className="text-xs text-muted-foreground mb-3">Add notes and adjustments to guide playbook generation.</p>
                      <Textarea
                        placeholder="Enter your notes, adjustments, priorities, or special considerations for the merger playbook..."
                        value={userNotes}
                        onChange={(e) => setUserNotes(e.target.value)}
                        className="flex-1 min-h-[200px] bg-background border-input text-sm resize-none"
                      />
                      <p className="text-[10px] text-muted-foreground mt-2">{userNotes.length} characters</p>
                    </aside>
                  )}
                </div>
              )}

              {/* ======== SCREEN 3: PLAYBOOK ======== */}
              {currentScreen === 'playbook' && (
                <div className="flex h-full">
                  {/* Playbook TOC Sidebar */}
                  {playbookData && (
                    <aside className="w-64 shrink-0 border-r border-border/30 bg-card p-4 overflow-y-auto">
                      <div className="flex items-center gap-2 mb-4">
                        <BookOpen className="h-4 w-4 text-primary" />
                        <h3 className="text-sm font-semibold tracking-wide">Table of Contents</h3>
                      </div>
                      <nav className="space-y-1">
                        {PLAYBOOK_SECTIONS.map((section, idx) => {
                          const SectionIcon = section.icon
                          return (
                            <button
                              key={section.key}
                              onClick={() => scrollToSection(section.key)}
                              className={cn(
                                'w-full flex items-center gap-2 px-3 py-2 rounded-md text-left text-xs transition-all',
                                activeSection === section.key
                                  ? 'bg-primary/10 text-primary font-medium'
                                  : 'text-foreground/70 hover:bg-muted hover:text-foreground'
                              )}
                            >
                              <span className="text-[10px] text-muted-foreground w-4">{idx + 1}.</span>
                              <SectionIcon className="h-3 w-3 shrink-0" />
                              <span className="truncate">{section.label}</span>
                            </button>
                          )
                        })}
                      </nav>
                    </aside>
                  )}

                  {/* Playbook Content */}
                  <div className="flex-1 flex flex-col overflow-hidden">
                    {/* Action Bar */}
                    {playbookData && (
                      <div className="h-12 border-b border-border/30 bg-card flex items-center justify-between px-6 shrink-0">
                        <div className="flex items-center gap-2">
                          <Button variant="ghost" size="sm" onClick={() => setCurrentScreen('research')} className="text-xs h-8">
                            <ArrowLeft className="mr-1 h-3 w-3" />
                            Back to Research
                          </Button>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setEditMode(!editMode)}
                            className="text-xs h-8"
                          >
                            {editMode ? <Eye className="mr-1 h-3 w-3" /> : <Edit className="mr-1 h-3 w-3" />}
                            {editMode ? 'Preview' : 'Edit'}
                          </Button>
                          {pdfUrl && (
                            <a href={pdfUrl} target="_blank" rel="noopener noreferrer">
                              <Button size="sm" className="text-xs h-8">
                                <Download className="mr-1 h-3 w-3" />
                                Download PDF
                              </Button>
                            </a>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Scrollable content */}
                    <ScrollArea className="flex-1">
                      <div className="p-6 max-w-4xl mx-auto">
                        {playbookLoading ? (
                          <PlaybookSkeleton />
                        ) : playbookData ? (
                          <div className="space-y-8">
                            {/* Title */}
                            <div className="text-center mb-8">
                              <h2 className="text-2xl font-bold font-serif tracking-wide text-foreground">Merger Implementation Playbook</h2>
                              <p className="text-sm text-muted-foreground mt-2">{companyA.name} & {companyB.name}</p>
                              <Separator className="mt-6" />
                            </div>

                            {/* Sections */}
                            {PLAYBOOK_SECTIONS.map((section, idx) => {
                              const SectionIcon = section.icon
                              const content = editMode
                                ? (editablePlaybook[section.key] ?? '')
                                : ((playbookData as Record<string, string>)?.[section.key] ?? '')
                              return (
                                <div
                                  key={section.key}
                                  ref={(el) => { sectionRefs.current[section.key] = el }}
                                  className="scroll-mt-4"
                                >
                                  <Card className="border-border/40 bg-card shadow-sm">
                                    <CardHeader className="pb-3">
                                      <div className="flex items-center gap-3">
                                        <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center">
                                          <SectionIcon className="h-4 w-4 text-primary" />
                                        </div>
                                        <div className="flex-1">
                                          <CardTitle className="text-base font-serif">
                                            <span className="text-muted-foreground mr-2">{idx + 1}.</span>
                                            {section.label}
                                          </CardTitle>
                                        </div>
                                        <Button
                                          variant="ghost"
                                          size="sm"
                                          onClick={() => handleCopy(content)}
                                          className="h-7 w-7 p-0"
                                        >
                                          {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                                        </Button>
                                      </div>
                                    </CardHeader>
                                    <CardContent>
                                      {editMode ? (
                                        <Textarea
                                          value={editablePlaybook[section.key] ?? ''}
                                          onChange={(e) => setEditablePlaybook(prev => ({ ...prev, [section.key]: e.target.value }))}
                                          className="min-h-[200px] bg-background border-input text-sm font-sans"
                                        />
                                      ) : (
                                        <div className="max-w-none">
                                          {renderMarkdown(content)}
                                        </div>
                                      )}
                                    </CardContent>
                                  </Card>
                                </div>
                              )
                            })}

                            {/* PDF download at bottom */}
                            {pdfUrl && (
                              <Card className="border-primary/20 bg-primary/5">
                                <CardContent className="py-6 flex items-center justify-between">
                                  <div className="flex items-center gap-3">
                                    <FileText className="h-5 w-5 text-primary" />
                                    <div>
                                      <p className="text-sm font-medium text-foreground">Playbook PDF Available</p>
                                      <p className="text-xs text-muted-foreground">Download the complete playbook document</p>
                                    </div>
                                  </div>
                                  <a href={pdfUrl} target="_blank" rel="noopener noreferrer">
                                    <Button className="px-6">
                                      <Download className="mr-2 h-4 w-4" />
                                      Download PDF
                                    </Button>
                                  </a>
                                </CardContent>
                              </Card>
                            )}

                            {/* Playbook error */}
                            {playbookError && (
                              <div className="flex items-center gap-2 p-4 bg-destructive/10 text-destructive rounded-lg border border-destructive/20">
                                <AlertCircle className="h-4 w-4 shrink-0" />
                                <p className="text-sm">{playbookError}</p>
                                <Button variant="destructive" size="sm" className="ml-auto" onClick={generatePlaybook}>
                                  Regenerate
                                </Button>
                              </div>
                            )}
                          </div>
                        ) : (
                          <div className="flex flex-col items-center justify-center h-full py-20 text-center">
                            <BookOpen className="h-12 w-12 text-muted-foreground/30 mb-4" />
                            <p className="text-muted-foreground text-sm">No playbook generated yet.</p>
                            <Button variant="outline" className="mt-4" onClick={() => setCurrentScreen('research')}>
                              Go to Research Review
                            </Button>
                          </div>
                        )}
                      </div>
                    </ScrollArea>
                  </div>
                </div>
              )}
            </div>
          </main>
        </div>

        {/* Agent Activity Panel */}
        <AgentActivityPanel
          isConnected={agentEvents.isConnected}
          events={agentEvents.events}
          thinkingEvents={agentEvents.thinkingEvents}
          lastThinkingMessage={agentEvents.lastThinkingMessage}
          activeAgentId={agentEvents.activeAgentId}
          activeAgentName={agentEvents.activeAgentName}
          isProcessing={agentEvents.isProcessing}
        />
      </div>
    </ErrorBoundary>
  )
}
