import { useCallback, useEffect, useState } from 'react'
import { FileText, Plus, Loader2, Trash2 } from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import * as repo from '@/repositories/documents'
import type { DocumentMeta } from '@/repositories/documents'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'

export function DocumentsPage() {
  const { user } = useAuth()
  const [docs, setDocs] = useState<DocumentMeta[]>([])
  const [loading, setLoading] = useState(true)
  const [name, setName] = useState('')
  const [type, setType] = useState('')
  const [exp, setExp] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const load = useCallback(async () => {
    if (!user) return
    setLoading(true)
    try {
      setDocs(await repo.getDocuments(user.id))
    } finally {
      setLoading(false)
    }
  }, [user])

  useEffect(() => {
    load()
  }, [load])

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault()
    if (!user || !name.trim()) return
    setSubmitting(true)
    try {
      await repo.createDocument({
        user_id: user.id,
        name: name.trim(),
        document_type: type.trim() || null,
        storage_path: null,
        expiration_date: exp || null,
        related_asset_id: null,
        notes: null,
      })
      setName('')
      setType('')
      setExp('')
      await load()
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="space-y-6 pt-2">
      <header>
        <h1 className="text-2xl font-semibold text-[var(--color-soft-white)]">Documentos</h1>
        <p className="mt-1 text-sm text-[var(--color-mid-gray)]">
          Cofre digital (metadados). Upload de arquivos via Storage em configuração posterior.
        </p>
      </header>

      <form onSubmit={handleAdd} className="space-y-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-black-secondary)] p-4">
        <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Nome do documento" required disabled={submitting} />
        <div className="grid grid-cols-2 gap-2">
          <Input value={type} onChange={(e) => setType(e.target.value)} placeholder="Tipo (contrato, escritura...)" disabled={submitting} />
          <Input type="date" value={exp} onChange={(e) => setExp(e.target.value)} disabled={submitting} />
        </div>
        <Button type="submit" size="sm" disabled={submitting}>
          {submitting ? <Loader2 className="animate-spin" size={16} /> : <><Plus size={16} /> Registrar</>}
        </Button>
      </form>

      {loading && (
        <div className="flex justify-center py-8">
          <Loader2 className="h-6 w-6 animate-spin text-[var(--color-red-primary)]" />
        </div>
      )}

      {!loading && docs.length === 0 && (
        <div className="rounded-2xl border border-dashed border-[var(--color-border-subtle)] p-10 text-center">
          <FileText className="mx-auto mb-3 text-[var(--color-mid-gray)]" size={28} />
          <p className="text-sm text-[var(--color-mid-gray)]">Nenhum documento</p>
        </div>
      )}

      <ul className="space-y-2">
        {docs.map((d) => (
          <li
            key={d.id}
            className="flex items-center justify-between rounded-xl border border-[var(--color-border)] bg-[var(--color-black-secondary)] px-4 py-3"
          >
            <div>
              <p className="text-sm font-medium text-[var(--color-soft-white)]">{d.name}</p>
              <p className="text-[11px] text-[var(--color-mid-gray)]">
                {d.document_type || 'documento'}
                {d.expiration_date
                  ? ` · expira ${new Date(d.expiration_date + 'T12:00:00').toLocaleDateString('pt-BR')}`
                  : ''}
              </p>
            </div>
            {user && (
              <button
                type="button"
                onClick={async () => {
                  if (confirm('Excluir?')) {
                    await repo.deleteDocument(d.id, user.id)
                    await load()
                  }
                }}
                className="p-1.5 text-[var(--color-mid-gray)] hover:text-[var(--color-red-primary)]"
              >
                <Trash2 size={16} />
              </button>
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}
