"use client";

import { Toggle } from "@/components/shadcn/ui/toggle";
import {
  Alert,
  AlertAction,
  AlertDescription,
  AlertTitle,
  Banner,
} from "@/components/shadcn/ui/alert";
import { Badge, CountBadge } from "@/components/shadcn/ui/badge";
import { Button } from "@/components/shadcn/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyMedia,
  EmptyTitle,
} from "@/components/shadcn/ui/empty";
import { Progress } from "@/components/shadcn/ui/progress";
import { Skeleton, SkeletonText } from "@/components/shadcn/ui/skeleton";
import { FileUpload } from "@/components/shadcn/ui/file-upload";
import { Combobox, type ComboboxOption } from "@/components/shadcn/ui/combobox";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/shadcn/ui/input-otp";
import { DIAL_CODES, type PhoneValue } from "@/lib/ai/phone";
import { ToggleGroup, ToggleGroupItem } from "@/components/shadcn/ui/toggle-group";
import { Textarea } from "@/components/shadcn/ui/textarea";
import {
  Field,
  FieldContent,
  FieldCounter,
  FieldDescription,
  FieldError,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@/components/shadcn/ui/field";
import { toast } from "sonner";
import {
  Sheet,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/shadcn/ui/sheet";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/shadcn/ui/alert-dialog";
import { Bell, CircleCheck, FileSearch, Plus, Search, X } from "lucide-react";
import { useCallback, useId, useState } from "react";
import { Stepper, TextLink } from "@/components/ai";
import { Checkbox } from "@/components/shadcn/ui/checkbox";
import { Input } from "@/components/shadcn/ui/input";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/shadcn/ui/input-group";
import { NativeSelect, NativeSelectOption } from "@/components/shadcn/ui/native-select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/shadcn/ui/popover";
import { RadioGroup, RadioGroupItem } from "@/components/shadcn/ui/radio-group";
import { Switch } from "@/components/shadcn/ui/switch";
import { Tabs, TabsList, TabsTrigger } from "@/components/shadcn/ui/tabs";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/shadcn/ui/tooltip";
import { EvidenceGallery } from "./EvidenceGallery";

const OCCUPATIONS: ComboboxOption[] = [
  { value: "2425", label: "Data analyst", code: "SOC 2425" },
  { value: "2136", label: "Programmers and software developers", code: "SOC 2136" },
  { value: "2423", label: "Management consultants and business analysts", code: "SOC 2423" },
];

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-4 border-t border-line py-8">
      <h2 className="font-display text-h2">{title}</h2>
      {children}
    </section>
  );
}

function ToastDemo() {
  return (
    <Button
      variant="outline"
      onClick={() => toast("To-do ticked", { action: { label: "Undo", onClick: () => {} } })}
    >
      Show a toast
    </Button>
  );
}

export function KitGallery() {
  const dialCodeId = useId();
  const [phone, setPhone] = useState<PhoneValue>({ dialCode: "+234", number: "" });
  const [answer, setAnswer] = useState("I built the reconciliation dashboard used by 40 analysts.");
  const [code, setCode] = useState("");
  const [agree, setAgree] = useState(true);
  const [alerts, setAlerts] = useState(false);
  const [plan, setPlan] = useState<"free" | "plus" | "pro">("plus");
  const [currency, setCurrency] = useState<"ngn" | "eur">("ngn");
  const [tab, setTab] = useState<"requirements" | "gaps" | "guide">("requirements");
  const [occupation, setOccupation] = useState<ComboboxOption | null>(null);
  const [dialog, setDialog] = useState(false);
  const [sheet, setSheet] = useState(false);
  const search = useCallback(
    async (query: string) =>
      OCCUPATIONS.filter((option) => option.label.toLowerCase().includes(query.toLowerCase())),
    [],
  );

  return (
    <>
      <Banner
        variant="warning"
        action={
          <Button size="sm" variant="outline">
            See what changed
          </Button>
        }
      >
        You&apos;re offline. Showing what you saw at 14:02.
      </Banner>
      <main className="mx-auto max-w-[1080px] px-4 py-10 md:px-8">
        <p className="text-overline text-muted uppercase">Nasuru AI</p>
        <h1 className="font-display text-h1">Component kit</h1>
        <p className="mt-2 max-w-[68ch] text-body-l text-muted">
          Every foundation component from design-system §8.1, in its states.
        </p>

        <Section title="Buttons">
          <div className="flex flex-wrap items-center gap-3">
            <Button>
              <Plus aria-hidden className="size-5" />
              Prepare answers
            </Button>
            <Button variant="outline">Save</Button>
            <Button variant="tertiary">See details</Button>
            <Button variant="destructive">Delete account</Button>
            <Button loading>Checking</Button>
            <Button disabled>Disabled</Button>
            <Button size="sm">Small</Button>
            <Button size="lg">Large</Button>
            <Button variant="ghost" size="icon" aria-label="Notifications" title="Notifications">
              <Bell aria-hidden className="size-5" />
            </Button>
            <Toggle
              variant="chip"
              size="default"
              aria-label="Search"
              title="Search"
              defaultPressed
              className="size-11 px-0"
            >
              <Search aria-hidden className="size-5" />
            </Toggle>
            <TextLink href="#" standalone>
              How ranking works
            </TextLink>
            <TextLink href="https://www.gov.uk" external>
              gov.uk
            </TextLink>
          </div>
        </Section>

        <Section title="Text fields">
          <div className="grid gap-6 md:grid-cols-2">
            <Field>
              <FieldLabel>Full name</FieldLabel>
              <Input placeholder="Chidinma Okafor" />
            </Field>
            <Field data-invalid={Boolean("Enter an email like name@example.com.")}>
              <FieldLabel>Email</FieldLabel>
              <Input type="email" />
              <FieldError>Enter an email like name@example.com.</FieldError>
            </Field>
            <Field>
              <FieldLabel>Phone number</FieldLabel>
              <div className="flex gap-2">
                <NativeSelect
                  id={dialCodeId}
                  aria-label="Country code"
                  wrapperClassName="w-28 shrink-0"
                  className="pr-8"
                  value={phone.dialCode}
                  onChange={(event) => setPhone({ ...phone, dialCode: event.target.value })}
                >
                  {DIAL_CODES.map((option) => (
                    <NativeSelectOption key={option.code + option.country} value={option.code}>
                      {option.country} {option.code}
                    </NativeSelectOption>
                  ))}
                </NativeSelect>
                <Input
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel-national"
                  placeholder="803 123 4567"
                  className="flex-1"
                  value={phone.number}
                  onChange={(event) => setPhone({ ...phone, number: event.target.value })}
                />
              </div>
              <FieldDescription>We&apos;ll text you a code.</FieldDescription>
            </Field>
            <Field>
              <FieldLabel className="sr-only">Search jobs</FieldLabel>
              <InputGroup>
                <InputGroupAddon>
                  <Search aria-hidden className="size-5" />
                </InputGroupAddon>
                <InputGroupInput placeholder="Search jobs" />
              </InputGroup>
            </Field>
            <Field data-invalid={answer.length > 60}>
              <div className="flex items-baseline justify-between gap-3">
                <FieldLabel>Why Zalando?</FieldLabel>
                <FieldCounter length={answer.length} max={60} />
              </div>
              <Textarea value={answer} onChange={(e) => setAnswer(e.target.value)} />
            </Field>
            <Field>
              <FieldLabel>Marital status</FieldLabel>
              <NativeSelect defaultValue="">
                <NativeSelectOption value="" disabled>
                  Choose one
                </NativeSelectOption>
                {[
                  { value: "single", label: "Single" },
                  { value: "married", label: "Married" },
                ].map((option) => (
                  <NativeSelectOption key={option.value} value={option.value}>
                    {option.label}
                  </NativeSelectOption>
                ))}
              </NativeSelect>
            </Field>
            <Field>
              <FieldLabel>Your occupation</FieldLabel>
              <Combobox
                value={occupation}
                onValueChange={setOccupation}
                search={search}
                placeholder="Choose your occupation"
                searchPlaceholder="Type your job title"
              />
            </Field>
            <Field>
              <FieldLabel>Enter the 6-digit code</FieldLabel>
              <InputOTP maxLength={6} value={code} onChange={setCode}>
                <InputOTPGroup>
                  <InputOTPSlot index={0} />
                  <InputOTPSlot index={1} />
                  <InputOTPSlot index={2} />
                  <InputOTPSlot index={3} />
                  <InputOTPSlot index={4} />
                  <InputOTPSlot index={5} />
                </InputOTPGroup>
              </InputOTP>
            </Field>
          </div>
        </Section>

        <Section title="Choices">
          <div className="grid gap-6 md:grid-cols-2">
            <div>
              <Field orientation="horizontal" className="min-h-11 items-start py-2.5">
                <Checkbox
                  checked={agree}
                  onCheckedChange={(checked) => setAgree(checked === true)}
                />
                <FieldContent>
                  <FieldLabel className="text-body font-normal">I agree to the terms</FieldLabel>
                  <FieldDescription>Read them first.</FieldDescription>
                </FieldContent>
              </Field>
              <Field orientation="horizontal" className="min-h-11 items-start py-2.5">
                <Checkbox checked={"indeterminate"} onCheckedChange={() => {}} />
                <FieldLabel className="text-body font-normal">Select all</FieldLabel>
              </Field>
              <Field orientation="horizontal" className="min-h-11 justify-between gap-4 py-2">
                <FieldContent>
                  <FieldLabel className="text-body font-normal">Job alerts</FieldLabel>
                  <FieldDescription>One digest a day at most.</FieldDescription>
                </FieldContent>
                <Switch checked={alerts} onCheckedChange={setAlerts} />
              </Field>
            </div>
            <div className="space-y-4">
              <FieldSet>
                <FieldLegend variant="label">Plan</FieldLegend>
                <RadioGroup value={plan ?? ""} onValueChange={setPlan}>
                  {[
                    { value: "free", label: "Free" },
                    { value: "plus", label: "Plus", description: "Unlimited answer packs" },
                    { value: "pro", label: "Pro" },
                  ].map((option) => (
                    <Field
                      key={option.value}
                      orientation="horizontal"
                      className="min-h-11 items-start py-2.5"
                    >
                      <RadioGroupItem value={option.value} />
                      {option.description ? (
                        <FieldContent>
                          <FieldLabel className="text-body font-normal">{option.label}</FieldLabel>
                          <FieldDescription>{option.description}</FieldDescription>
                        </FieldContent>
                      ) : (
                        <FieldLabel className="text-body font-normal">{option.label}</FieldLabel>
                      )}
                    </Field>
                  ))}
                </RadioGroup>
              </FieldSet>
              <ToggleGroup
                type="single"
                spacing={1}
                aria-label="Currency"
                value={currency}
                onValueChange={(value) => value && setCurrency(value as "ngn" | "eur")}
                className="inline-flex rounded-r-md border border-field-line bg-sunken p-0.5"
              >
                <ToggleGroupItem
                  value="ngn"
                  className="h-9 rounded-r-sm px-3 text-body-s font-semibold text-muted hover:bg-transparent hover:text-ink data-[state=on]:bg-surface data-[state=on]:text-ink data-[state=on]:shadow-e1"
                >
                  ₦ Naira
                </ToggleGroupItem>
                <ToggleGroupItem
                  value="eur"
                  className="h-9 rounded-r-sm px-3 text-body-s font-semibold text-muted hover:bg-transparent hover:text-ink data-[state=on]:bg-surface data-[state=on]:text-ink data-[state=on]:shadow-e1"
                >
                  € Euro
                </ToggleGroupItem>
              </ToggleGroup>
            </div>
          </div>
        </Section>

        <Section title="Tabs, chips and pills">
          <Tabs
            value={tab}
            onValueChange={(value) => setTab(value as "requirements" | "gaps" | "guide")}
          >
            <TabsList variant="line" aria-label="Route detail">
              <TabsTrigger value="requirements" className="flex-none px-3">
                Requirements
              </TabsTrigger>
              <TabsTrigger value="gaps" className="flex-none px-3">
                Gaps
              </TabsTrigger>
              <TabsTrigger value="guide" className="flex-none px-3">
                Guide
              </TabsTrigger>
            </TabsList>
          </Tabs>
          <div className="flex flex-wrap items-center gap-2">
            <Toggle variant="chip" defaultPressed>
              Berlin
            </Toggle>
            <Toggle variant="chip">Munich</Toggle>
            <Badge variant="outline" className="h-9 gap-1.5 pr-0 pl-3 text-body-s">
              Salary ≥ threshold
              <Button variant="ghost" size="icon-sm" aria-label="Remove Salary ≥ threshold">
                <X aria-hidden />
              </Button>
            </Badge>
            <Badge variant="success">
              <CircleCheck aria-hidden className="size-3.5" />
              Eligible
            </Badge>
            <Badge variant="info">Eligible if…</Badge>
            <Badge variant="warning">Awaiting re-check</Badge>
            <Badge variant="destructive">Blocked for your nationality</Badge>
            <CountBadge count={3} label="unread notifications" />
          </div>
        </Section>

        <Section title="Overlays">
          <div className="flex flex-wrap items-center gap-3">
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="outline">Hover or focus me</Button>
              </TooltipTrigger>
              <TooltipContent>Trust 92 out of 100, high trust</TooltipContent>
            </Tooltip>
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline">Germany ▾</Button>
              </PopoverTrigger>
              <PopoverContent aria-label="Destination" className="flex w-56 flex-col p-2">
                <Button variant="tertiary">Compare all 7</Button>
                <Button variant="tertiary">Switch destination…</Button>
              </PopoverContent>
            </Popover>
            <Button variant="outline" onClick={() => setDialog(true)}>
              Open dialog
            </Button>
            <Button variant="outline" onClick={() => setSheet(true)}>
              Open sheet
            </Button>
            <ToastDemo />
          </div>
          <AlertDialog
            open={dialog}
            onOpenChange={(next) => {
              if (!next) setDialog(false);
            }}
          >
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Archive your Canada pipeline?</AlertDialogTitle>
                <AlertDialogDescription>
                  You can switch back after 30 days and restore it.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction
                  variant="destructive"
                  onClick={(event) => {
                    event.preventDefault();
                    setDialog(false);
                  }}
                >
                  Archive and switch
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
          <Sheet
            open={sheet}
            onOpenChange={(next) => {
              if (!next) setSheet(false);
            }}
          >
            <SheetContent
              side="right"
              className="w-full gap-0 sm:max-w-[400px]"
              aria-describedby={undefined}
            >
              <SheetHeader className="border-b border-border">
                <SheetTitle className="font-display text-h3">Filters</SheetTitle>
              </SheetHeader>
              <div className="flex-1 overflow-y-auto px-4 py-4">
                <Field orientation="horizontal" className="min-h-11 justify-between gap-4 py-2">
                  <FieldLabel className="text-body font-normal">
                    Salary meets the visa threshold
                  </FieldLabel>
                  <Switch checked={true} onCheckedChange={() => {}} />
                </Field>
                <Field orientation="horizontal" className="min-h-11 justify-between gap-4 py-2">
                  <FieldLabel className="text-body font-normal">
                    Show caution jobs (trust 40–59)
                  </FieldLabel>
                  <Switch checked={false} onCheckedChange={() => {}} />
                </Field>
              </div>
              <SheetFooter className="flex-row border-t border-border">
                <Button onClick={() => setSheet(false)}>Show 1,284 jobs</Button>
              </SheetFooter>
            </SheetContent>
          </Sheet>
        </Section>

        <Section title="Feedback">
          <div className="space-y-3">
            <Alert>
              <AlertTitle>Checked against rules as of 21 Sep 2026</AlertTitle>
            </Alert>
            <Alert variant="success">
              <AlertTitle>Answers ready</AlertTitle>
              <AlertDescription>Copy them into the form, then mark it applied.</AlertDescription>
            </Alert>
            <Alert variant="warning" onDismiss={() => {}}>
              <AlertTitle>3 figures are awaiting re-check</AlertTitle>
            </Alert>
            <Alert variant="danger">
              <AlertTitle>{"We couldn't reach the Greenhouse form"}</AlertTitle>
              <AlertDescription>Try again, or use the extension on your laptop.</AlertDescription>
              <AlertAction>
                <Button size="sm" variant="outline">
                  Try again
                </Button>
              </AlertAction>
            </Alert>
          </div>
          <div className="grid gap-6 md:grid-cols-2">
            <div className="space-y-3 rounded-r-md border border-line p-5">
              <Skeleton className="h-6 w-1/2" />
              <SkeletonText lines={3} />
            </div>
            <div className="space-y-5">
              <Progress label="Profile completeness" value={64} />
              <Stepper
                steps={[
                  "Welcome",
                  "Upload",
                  "Questions",
                  "Confirm",
                  "Occupation",
                  "Destination",
                  "Results",
                ]}
                current={2}
                minutesLeft={6}
              />
            </div>
          </div>
          <Empty>
            <EmptyMedia>
              <FileSearch />
            </EmptyMedia>
            <EmptyTitle>No saved jobs yet</EmptyTitle>
            <EmptyDescription>
              Save a job to keep it here, even after the posting closes.
            </EmptyDescription>
            <EmptyContent>
              <Button variant="outline">Search jobs</Button>
            </EmptyContent>
          </Empty>
        </Section>

        <Section title="File upload">
          <FileUpload
            label="Upload your CV"
            hint="PDF or Word, up to 20 MB"
            accept=".pdf,.doc,.docx"
            maxBytes={20 * 1024 * 1024}
            onFiles={() => {}}
            onRetry={() => {}}
            onRemove={() => {}}
            items={[
              {
                id: "1",
                name: "Chidinma-Okafor-CV.pdf",
                size: 4_200_000,
                type: "application/pdf",
                status: "uploading",
                progress: 62,
              },
              {
                id: "2",
                name: "WAEC-certificate.jpg",
                size: 1_300_000,
                type: "image/jpeg",
                status: "paused",
              },
              {
                id: "3",
                name: "Transcript.pdf",
                size: 900_000,
                type: "application/pdf",
                status: "done",
                note: "We'll read this in the background.",
              },
              {
                id: "4",
                name: "Passport.jpg",
                size: 700_000,
                type: "image/jpeg",
                status: "failed",
                note: "The connection dropped.",
              },
            ]}
          />
        </Section>
        <EvidenceGallery />
      </main>
    </>
  );
}
