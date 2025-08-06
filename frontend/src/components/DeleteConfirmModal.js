"use client"

import { Card, CardContent, CardHeader, CardTitle } from "./ui/card"
import { Button } from "./ui/button"
import { AlertTriangle, X } from "lucide-react"

export default function DeleteConfirmModal({ isOpen, onClose, onConfirm, userName, loading, type = "utilisateur" }) {
  if (!isOpen) return null

  const getTypeText = () => {
    switch (type) {
      case "ecole":
        return { singular: "l'école", article: "cette école" }
      case "utilisateur":
      default:
        return { singular: "l'utilisateur", article: "cet utilisateur" }
    }
  }

  const typeText = getTypeText()

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-md shadow-2xl border-0">
        <CardHeader className="bg-red-50 border-b border-red-100">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-red-100 rounded-full">
                <AlertTriangle className="h-6 w-6 text-red-600" />
              </div>
              <CardTitle className="text-lg text-red-900">Confirmer la suppression</CardTitle>
            </div>
            <Button variant="ghost" size="sm" onClick={onClose} className="hover:bg-red-100">
              <X className="h-4 w-4" />
            </Button>
          </div>
        </CardHeader>

        <CardContent className="p-6">
          <div className="space-y-4">
            <div className="text-center">
              <p className="text-gray-700 mb-2">Êtes-vous sûr de vouloir supprimer {typeText.singular} :</p>
              <p className="font-semibold text-lg text-gray-900">{userName}</p>
            </div>

            <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
              <div className="flex items-start space-x-2">
                <AlertTriangle className="h-5 w-5 text-amber-600 mt-0.5" />
                <div className="text-sm text-amber-800">
                  <p className="font-medium mb-1">Attention :</p>
                  <p>
                    Cette action est irréversible. Toutes les données associées à {typeText.article} seront
                    définitivement supprimées.
                  </p>
                </div>
              </div>
            </div>

            <div className="flex space-x-3 pt-4">
              <Button variant="outline" onClick={onClose} className="flex-1 h-11 bg-transparent" disabled={loading}>
                Annuler
              </Button>
              <Button
                onClick={onConfirm}
                disabled={loading}
                className="flex-1 h-15 bg-red-600 hover:bg-red-700 text-white font-semibold"
              >
                {loading ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Suppression...
                  </>
                ) : (
                  "Supprimer définitivement"
                )}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
