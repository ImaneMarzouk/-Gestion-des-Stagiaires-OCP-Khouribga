"use client"

import { useState, useEffect } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "./components/ui/dialog"
import { Button } from "./components/ui/button"
import { Checkbox } from "./components/ui/checkbox"
import { Label } from "./components/ui/label"
import type { Stagiaire, DocumentStatus } from "./app/documents/attestations/page"
import { FileDown } from "lucide-react"

interface DocumentChecklistModalProps {
  isOpen: boolean
  onClose: () => void
  stagiaire: Stagiaire
  initialDocumentStatus: DocumentStatus
  onSave: (status: DocumentStatus) => void
  onDownload: (stagiaire: Stagiaire, status: DocumentStatus) => void
}

export function DocumentChecklistModal({
  isOpen,
  onClose,
  stagiaire,
  initialDocumentStatus,
  onSave,
  onDownload,
}: DocumentChecklistModalProps) {
  const [documentStatus, setDocumentStatus] = useState<DocumentStatus>(initialDocumentStatus)

  useEffect(() => {
    // Update internal state when initialDocumentStatus prop changes
    setDocumentStatus(initialDocumentStatus)
  }, [initialDocumentStatus])

  const handleCheckboxChange = (key: keyof DocumentStatus, checked: boolean) => {
    setDocumentStatus((prev) => ({
      ...prev,
      [key]: checked,
    }))
  }

  const handleSave = () => {
    onSave(documentStatus)
    // Optionally close modal after save, or keep open for further edits
  }

  const handleDownload = () => {
    onDownload(stagiaire, documentStatus)
    onClose() // Close modal after attempting download
  }

  const allDocumentsReceived =
    documentStatus.convocationRecue &&
    documentStatus.rapportRecu &&
    documentStatus.fichePresenceRecue &&
    documentStatus.copieCinRecue &&
    documentStatus.fichierAppreciationRecue

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>
            Vérification des documents pour {stagiaire.nom} {stagiaire.prenom}
          </DialogTitle>
          <DialogDescription>Cochez les documents reçus pour ce stagiaire.</DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="flex items-center space-x-2">
            <Checkbox
              id="convocation"
              checked={documentStatus.convocationRecue}
              onCheckedChange={(checked) => handleCheckboxChange("convocationRecue", !!checked)}
            />
            <Label htmlFor="convocation">Convocation de stage</Label>
          </div>
          <div className="flex items-center space-x-2">
            <Checkbox
              id="rapport"
              checked={documentStatus.rapportRecu}
              onCheckedChange={(checked) => handleCheckboxChange("rapportRecu", !!checked)}
            />
            <Label htmlFor="rapport">Rapport de stage</Label>
          </div>
          <div className="flex items-center space-x-2">
            <Checkbox
              id="fiche_presence"
              checked={documentStatus.fichePresenceRecue}
              onCheckedChange={(checked) => handleCheckboxChange("fichePresenceRecue", !!checked)}
            />
            <Label htmlFor="fiche_presence">Fiche de présence</Label>
          </div>
          <div className="flex items-center space-x-2">
            <Checkbox
              id="copie_cin"
              checked={documentStatus.copieCinRecue}
              onCheckedChange={(checked) => handleCheckboxChange("copieCinRecue", !!checked)}
            />
            <Label htmlFor="copie_cin">Copie de la CIN</Label>
          </div>
          <div className="flex items-center space-x-2">
            <Checkbox
              id="fichier_appreciation"
              checked={documentStatus.fichierAppreciationRecue}
              onCheckedChange={(checked) => handleCheckboxChange("fichierAppreciationRecue", !!checked)}
            />
            <Label htmlFor="fichier_appreciation">Fichier d’appréciation du stage</Label>
          </div>
        </div>
        <DialogFooter className="flex flex-col sm:flex-row sm:justify-between gap-2">
          <Button variant="outline" onClick={handleSave}>
            Enregistrer les documents reçus
          </Button>
          <Button onClick={handleDownload} disabled={!allDocumentsReceived}>
            <FileDown className="mr-2 h-4 w-4" /> Télécharger Attestation
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
