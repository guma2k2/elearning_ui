"use client";

import { useState } from "react";
import Link from "next/link";
import { useQueryClient } from "@tanstack/react-query";
import { Award } from "lucide-react";
import { GetCertificateDialog } from "@/components/certificates/GetCertificateDialog";
import { Button } from "@/components/ui/Button";
import { useMessages } from "@/i18n/LanguageProvider";
import type { LearningCourseItem } from "@/types/cart";
import { MY_LEARNING_QUERY_KEY, certificateRoute } from "@/utils/constants";

/** For a course with a certificate that is ready or issued. */
export function CertificateButton({ item }: { item: LearningCourseItem }) {
  const { getCertificate: texts } = useMessages();
  const queryClient = useQueryClient();
  const [isOpen, setIsOpen] = useState(false);
  const { course, certificateCode } = item;

  if (certificateCode) {
    return (
      <Button variant="outline" size="sm" asChild>
        <Link
          href={certificateRoute(certificateCode)}
          aria-label={texts.viewOf(course.title)}
        >
          <Award className="h-4 w-4" aria-hidden />
          {texts.view}
        </Link>
      </Button>
    );
  }

  const handleClose = (isRefused: boolean) => {
    setIsOpen(false);
    // Not before closing: the new status can remove this button and the reason with it.
    if (isRefused) {
      void queryClient.invalidateQueries({ queryKey: MY_LEARNING_QUERY_KEY });
    }
  };

  return (
    <>
      <Button
        type="button"
        size="sm"
        aria-label={texts.getOf(course.title)}
        onClick={() => setIsOpen(true)}
      >
        <Award className="h-4 w-4" aria-hidden />
        {texts.get}
      </Button>
      {isOpen && <GetCertificateDialog course={course} onClose={handleClose} />}
    </>
  );
}
