import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";

import { Checkbox } from "./checkbox";
import { Combobox, type ComboboxOption } from "./combobox";
import { DatePicker } from "./date-picker";
import {
  counterTone,
  Field,
  FieldCounter,
  FieldDescription,
  FieldError,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "./field";
import { FileUpload } from "./file-upload";
import { Input } from "./input";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "./input-otp";
import { NativeSelect, NativeSelectOption } from "./native-select";
import { PasswordInput } from "./password-input";
import { RadioGroup, RadioGroupItem } from "./radio-group";
import { Switch } from "./switch";

describe("Field", () => {
  it("labels its control and describes it with the error and helper it renders", () => {
    render(
      <Field data-invalid>
        <FieldLabel>Email address</FieldLabel>
        <Input />
        <FieldError>Enter an email like name@example.com.</FieldError>
        <FieldDescription>We&apos;ll send your plan here.</FieldDescription>
      </Field>,
    );
    const input = screen.getByLabelText("Email address");
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAccessibleDescription(
      "Enter an email like name@example.com. We'll send your plan here.",
    );
  });

  it("is not invalid, and not described, when there is nothing to say", () => {
    render(
      <Field data-invalid={false}>
        <FieldLabel>City</FieldLabel>
        <Input />
        <FieldError>{undefined}</FieldError>
      </Field>,
    );
    const input = screen.getByLabelText("City");
    expect(input).not.toHaveAttribute("aria-invalid");
    expect(input).not.toHaveAttribute("aria-describedby");
  });

  it("labels a native select", () => {
    render(
      <Field>
        <FieldLabel>Marital status</FieldLabel>
        <NativeSelect defaultValue="single">
          <NativeSelectOption value="single">Single</NativeSelectOption>
          <NativeSelectOption value="married">Married</NativeSelectOption>
        </NativeSelect>
      </Field>,
    );
    expect(screen.getByRole("combobox", { name: "Marital status" })).toHaveValue("single");
  });
});

describe("FieldCounter", () => {
  it("turns warning at 90% and danger over the limit", () => {
    expect(counterTone(449, 500)).toBe("ok");
    expect(counterTone(450, 500)).toBe("warning");
    expect(counterTone(500, 500)).toBe("warning");
    expect(counterTone(501, 500)).toBe("danger");
  });

  it("says how far over the limit an answer is", () => {
    render(<FieldCounter length={13} max={10} />);
    expect(screen.getByText(/13 \/ 10/)).toBeInTheDocument();
    expect(screen.getByText(/3 over the limit/)).toBeInTheDocument();
  });
});

describe("PasswordInput", () => {
  it("shows and hides the password", async () => {
    const user = userEvent.setup();
    render(
      <Field>
        <FieldLabel>Password</FieldLabel>
        <PasswordInput defaultValue="hunter22" />
      </Field>,
    );
    const input = screen.getByLabelText("Password");
    expect(input).toHaveAttribute("type", "password");
    await user.click(screen.getByRole("button", { name: "Show password" }));
    expect(input).toHaveAttribute("type", "text");
    expect(screen.getByRole("button", { name: "Hide password" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  });
});

function OtpHarness({ onComplete }: { onComplete: (code: string) => void }) {
  const [code, setCode] = useState("");
  return (
    <Field>
      <FieldLabel>Code</FieldLabel>
      <InputOTP maxLength={6} value={code} onChange={setCode} onComplete={onComplete}>
        <InputOTPGroup>
          {[0, 1, 2, 3, 4, 5].map((index) => (
            <InputOTPSlot key={index} index={index} />
          ))}
        </InputOTPGroup>
      </InputOTP>
    </Field>
  );
}

describe("InputOTP", () => {
  it("offers the SMS code to the phone and completes on the sixth digit", async () => {
    const user = userEvent.setup();
    const onComplete = vi.fn();
    render(<OtpHarness onComplete={onComplete} />);
    const input = screen.getByLabelText("Code");
    expect(input).toHaveAttribute("autocomplete", "one-time-code");
    expect(input).toHaveAttribute("inputmode", "numeric");
    await user.click(input);
    await user.keyboard("123456");
    expect(onComplete).toHaveBeenCalledWith("123456");
  });

  it("refuses letters", async () => {
    const user = userEvent.setup();
    render(<OtpHarness onComplete={() => {}} />);
    const input = screen.getByLabelText("Code");
    await user.click(input);
    await user.keyboard("12ab");
    expect(input).toHaveValue("12");
  });
});

describe("choice controls", () => {
  it("shows an indeterminate checkbox as mixed", () => {
    render(
      <Field orientation="horizontal">
        <Checkbox checked="indeterminate" />
        <FieldLabel>Select all</FieldLabel>
      </Field>,
    );
    expect(screen.getByRole("checkbox", { name: "Select all" })).toHaveAttribute(
      "aria-checked",
      "mixed",
    );
  });

  it("reports a switch as a switch", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <Field orientation="horizontal">
        <FieldLabel>Job alerts</FieldLabel>
        <Switch checked={false} onCheckedChange={onChange} />
      </Field>,
    );
    await user.click(screen.getByRole("switch", { name: "Job alerts" }));
    expect(onChange).toHaveBeenCalledWith(true);
  });

  it("labels each radio and reports the chosen value", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn<(value: "yes" | "no") => void>();
    render(
      <FieldSet>
        <FieldLegend variant="label">Moving with a partner?</FieldLegend>
        <RadioGroup<"yes" | "no"> value="" onValueChange={onChange}>
          {(["yes", "no"] as const).map((value) => (
            <Field key={value} orientation="horizontal">
              <RadioGroupItem value={value} />
              <FieldLabel>{value === "yes" ? "Yes" : "No"}</FieldLabel>
            </Field>
          ))}
        </RadioGroup>
      </FieldSet>,
    );
    expect(screen.getByRole("radiogroup")).toBeInTheDocument();
    await user.click(screen.getByRole("radio", { name: "No" }));
    expect(onChange).toHaveBeenCalledWith("no");
  });
});

const OCCUPATIONS: ComboboxOption[] = [
  { value: "2425", label: "Data analyst", code: "SOC 2425" },
  { value: "2136", label: "Programmer", code: "SOC 2136" },
];

function ComboHarness({ search }: { search: (q: string) => Promise<ComboboxOption[]> }) {
  const [value, setValue] = useState<ComboboxOption | null>(null);
  return (
    <>
      <Field>
        <FieldLabel>Your occupation</FieldLabel>
        <Combobox value={value} onValueChange={setValue} search={search} />
      </Field>
      <output>{value?.value ?? "none"}</output>
    </>
  );
}

describe("Combobox", () => {
  it("searches as you type and picks with the keyboard", async () => {
    const user = userEvent.setup();
    const search = vi.fn(async () => OCCUPATIONS);
    render(<ComboHarness search={search} />);
    await user.click(screen.getByRole("combobox", { name: "Your occupation" }));
    await user.keyboard("data");
    await screen.findByRole("option", { name: /Data analyst/ });
    expect(search).toHaveBeenLastCalledWith("data");
    // The first option is active on arrival; ArrowDown moves to the second.
    await user.keyboard("{ArrowDown}{Enter}");
    expect(screen.getByText("2136")).toBeInTheDocument();
    expect(screen.getByRole("combobox", { name: "Your occupation" })).toHaveTextContent(
      "Programmer",
    );
  });

  it("ignores a slow answer to an older query", async () => {
    const user = userEvent.setup();
    let resolveOld: (value: ComboboxOption[]) => void = () => {};
    const search = vi.fn((query: string) =>
      query === "da"
        ? new Promise<ComboboxOption[]>((resolve) => {
            resolveOld = resolve;
          })
        : Promise.resolve([OCCUPATIONS[1]]),
    );
    render(<ComboHarness search={search} />);
    await user.click(screen.getByRole("combobox", { name: "Your occupation" }));
    await user.keyboard("da");
    await waitFor(() => expect(search).toHaveBeenCalledWith("da"));
    await user.keyboard("tab");
    await screen.findByRole("option", { name: /Programmer/ });
    await act(async () => resolveOld([OCCUPATIONS[0]]));
    expect(screen.queryByRole("option", { name: /Data analyst/ })).not.toBeInTheDocument();
  });
});

function DateHarness({ initial = "" }: { initial?: string }) {
  const [value, setValue] = useState(initial);
  return (
    <>
      <Field>
        <FieldLabel>Arrival date</FieldLabel>
        <DatePicker value={value} onValueChange={setValue} clearable />
      </Field>
      <output>{value || "none"}</output>
    </>
  );
}

describe("DatePicker", () => {
  it("picks a day as an ISO date and shows it in words", async () => {
    const user = userEvent.setup();
    render(<DateHarness initial="2027-03-10" />);
    const trigger = screen.getByRole("button", { name: "Arrival date" });
    expect(trigger).toHaveTextContent("10 March 2027");
    await user.click(trigger);
    await user.click(screen.getByRole("button", { name: /March 14th, 2027/ }));
    expect(screen.getByText("2027-03-14")).toBeInTheDocument();
    expect(trigger).toHaveTextContent("14 March 2027");
  });

  it("clears an optional date", async () => {
    const user = userEvent.setup();
    render(<DateHarness initial="2027-03-10" />);
    await user.click(screen.getByRole("button", { name: "Clear date" }));
    expect(screen.getByText("none")).toBeInTheDocument();
  });
});

describe("FileUpload", () => {
  it("refuses files over the limit and passes the rest on", () => {
    const onFiles = vi.fn();
    render(<FileUpload label="Upload your CV" maxBytes={1024} items={[]} onFiles={onFiles} />);
    const input = screen.getByLabelText(/Upload your CV/);
    const small = new File(["cv"], "cv.pdf", { type: "application/pdf" });
    const big = new File(["x".repeat(2048)], "scan.pdf", { type: "application/pdf" });
    fireEvent.change(input, { target: { files: [small, big] } });
    expect(onFiles).toHaveBeenCalledWith([small]);
    expect(screen.getByRole("alert")).toHaveTextContent("scan.pdf is over 1 KB");
  });

  it("shows progress, and paused and failed states in words", () => {
    render(
      <FileUpload
        label="Upload"
        onFiles={() => {}}
        onRetry={() => {}}
        items={[
          {
            id: "0",
            name: "degree.pdf",
            size: 1_000_000,
            type: "application/pdf",
            status: "uploading",
            progress: 40,
          },
          { id: "1", name: "cv.pdf", size: 4_200_000, type: "application/pdf", status: "paused" },
          {
            id: "2",
            name: "passport.jpg",
            size: 900_000,
            type: "image/jpeg",
            status: "failed",
            note: "The connection dropped.",
          },
        ]}
      />,
    );
    expect(screen.getByRole("progressbar", { name: "Uploading degree.pdf" })).toHaveAttribute(
      "aria-valuenow",
      "40",
    );
    expect(screen.getByText(/Paused: waiting for a connection/)).toBeInTheDocument();
    expect(screen.getByText("The connection dropped.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Retry/ })).toBeInTheDocument();
  });
});
