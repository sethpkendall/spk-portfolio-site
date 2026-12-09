"use client";

import { ReactNode, useEffect, useState } from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { useMediaQuery } from "@/hooks/use-media-query";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";

type ResponsiveMealDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  children: ReactNode;
  mobileMode?: "drawer" | "fixed";
};

export default function ResponsiveMealDialog({
  open,
  onOpenChange,
  title,
  description,
  children,
  mobileMode = "drawer",
}: ResponsiveMealDialogProps) {
  const isDesktop = useMediaQuery("(min-width: 768px)");
  const [viewport, setViewport] = useState<{ top: number; height: number }>();

  useEffect(() => {
    if (!open || mobileMode !== "fixed") {
      setViewport(undefined);
      return;
    }
    const visual = window.visualViewport;
    const update = () =>
      setViewport({
        top: visual?.offsetTop ?? 0,
        height: visual?.height ?? window.innerHeight,
      });
    update();
    visual?.addEventListener("resize", update);
    visual?.addEventListener("scroll", update);
    window.addEventListener("resize", update);
    return () => {
      visual?.removeEventListener("resize", update);
      visual?.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [open, mobileMode]);

  if (isDesktop) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-h-[90vh] overflow-y-auto bg-white sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>{title}</DialogTitle>
            {description && <DialogDescription>{description}</DialogDescription>}
          </DialogHeader>
          {children}
        </DialogContent>
      </Dialog>
    );
  }

  if (mobileMode === "fixed") {
    return (
      <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
        <DialogPrimitive.Portal>
          <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/80" />
          <DialogPrimitive.Content
            className="fixed left-0 z-50 flex w-full flex-col overflow-hidden bg-white shadow-lg"
            style={{
              top: viewport?.top ?? 0,
              height: viewport?.height ?? "100dvh",
            }}
          >
            <div className="flex items-start justify-between gap-4 border-b p-4">
              <div>
                <DialogPrimitive.Title className="text-lg font-semibold">
                  {title}
                </DialogPrimitive.Title>
                <DialogPrimitive.Description className="text-sm text-slate-600">
                  {description || "Meal details"}
                </DialogPrimitive.Description>
              </div>
              <DialogPrimitive.Close
                className="rounded p-2 text-sm focus-visible:outline focus-visible:outline-2"
                aria-label="Close meal form"
              >
                Close
              </DialogPrimitive.Close>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
              {children}
            </div>
          </DialogPrimitive.Content>
        </DialogPrimitive.Portal>
      </DialogPrimitive.Root>
    );
  }

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent className="max-h-[92vh] bg-white">
        <DrawerHeader>
          <DrawerTitle>{title}</DrawerTitle>
          {description && <DrawerDescription>{description}</DrawerDescription>}
        </DrawerHeader>
        <div className="overflow-y-auto px-4 pb-4">{children}</div>
      </DrawerContent>
    </Drawer>
  );
}
