import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { LoadErrorAlert } from "@/components/LoadErrorAlert";
import { TurnOffTwoStepDialog } from "@/components/settings/TurnOffTwoStepDialog";
import { TwoStepCodeForm } from "@/components/settings/TwoStepCodeForm";
import { TwoStepPasswordForm } from "@/components/settings/TwoStepPasswordForm";
import { Alert, type AlertProps } from "@/components/ui/Alert";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { useTwoStepQuery } from "@/hooks/useTwoStep";
import { useMessages } from "@/i18n/LanguageProvider";
import type { TwoStepSetup } from "@/types/twoStep";
import { TWO_STEP_QUERY_KEY } from "@/utils/constants";

type Notice = Pick<AlertProps, "variant" | "title" | "children">;

interface TwoStepSettingsProps {
  isStudent: boolean;
  isOpen: boolean;
}

export function TwoStepSettings({ isStudent, isOpen }: TwoStepSettingsProps) {
  const { common, twoStep } = useMessages();
  const queryClient = useQueryClient();
  const { data: status, isError, refetch } = useTwoStepQuery(isOpen);
  const [step, setStep] = useState<"start" | "password" | TwoStepSetup>(
    "start"
  );
  const [isTurningOff, setIsTurningOff] = useState(false);
  const [notice, setNotice] = useState<Notice | null>(null);

  const finish = (nextNotice: Notice | null) => {
    setStep("start");
    setIsTurningOff(false);
    setNotice(nextNotice);
  };

  const showChangedElsewhere = (title: string) => {
    finish({ title, children: twoStep.changedElsewhere });
    void queryClient.resetQueries({ queryKey: TWO_STEP_QUERY_KEY });
  };
  const showAlreadyOn = () => showChangedElsewhere(twoStep.alreadyOn);

  const renderSetup = () => {
    if (step === "start") {
      return (
        <Button
          type="button"
          size="lg"
          className="self-start"
          onClick={() => {
            setNotice(null);
            setStep("password");
          }}
        >
          {twoStep.turnOn}
        </Button>
      );
    }
    if (step === "password") {
      return (
        <TwoStepPasswordForm
          isStudent={isStudent}
          onStarted={(setup) => {
            setNotice(null);
            setStep(setup);
          }}
          onAlreadyOn={showAlreadyOn}
          onCancel={() => finish(null)}
        />
      );
    }
    return (
      <TwoStepCodeForm
        setup={step}
        onTurnedOn={() =>
          finish({
            variant: "success",
            title: twoStep.turnedOn,
            children: twoStep.waitForNewCode,
          })
        }
        onExpired={() => {
          setNotice({
            variant: "warning",
            title: twoStep.expired,
            children: twoStep.startAgain,
          });
          setStep("password");
        }}
        onAlreadyOn={showAlreadyOn}
        onCancel={() => finish(null)}
      />
    );
  };

  if (isError) {
    return <LoadErrorAlert title={twoStep.loadFailed} onRetry={refetch} />;
  }
  if (!status) {
    return (
      <div aria-busy="true" aria-label={common.loading} className="space-y-3">
        <Skeleton className="h-5 w-44" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-10 w-32 rounded-md" />
      </div>
    );
  }

  const isSettingUp = typeof step === "object";

  return (
    <div className="flex flex-col gap-5">
      <div className="space-y-1">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="font-semibold">{twoStep.title}</h3>
          <Badge variant={status.enabled ? "success" : "secondary"}>
            {status.enabled ? twoStep.on : twoStep.off}
          </Badge>
        </div>
        <p className="text-muted-foreground">
          {status.enabled ? twoStep.onText : twoStep.offText}
        </p>
      </div>
      {notice && <Alert {...notice} />}
      {status.enabled ? (
        <Button
          type="button"
          variant="outline"
          size="lg"
          className="self-start"
          onClick={() => {
            setNotice(null);
            setIsTurningOff(true);
          }}
        >
          {twoStep.turnOff}
        </Button>
      ) : (
        <>
          {!isSettingUp && (
            <div className="space-y-1">
              <p className="font-medium">{twoStep.before}</p>
              <ul className="list-disc space-y-1 pl-5 text-muted-foreground">
                <li>
                  {isStudent ? twoStep.everySignIn : twoStep.everySignInStaff}
                </li>
                <li>{twoStep.othersSignedOut}</li>
                <li>{twoStep.lostPhone}</li>
              </ul>
            </div>
          )}
          {renderSetup()}
        </>
      )}
      {isTurningOff && (
        <TurnOffTwoStepDialog
          onTurnedOff={() =>
            finish({ variant: "success", title: twoStep.turnedOff })
          }
          onAlreadyOff={() => showChangedElsewhere(twoStep.alreadyOff)}
          onClose={() => setIsTurningOff(false)}
        />
      )}
    </div>
  );
}
