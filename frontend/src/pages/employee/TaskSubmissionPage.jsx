import SubmitTaskModal from '../../features/submissions/SubmitTaskModal';

export default function TaskSubmissionPage({
  task,
  comment,
  onCommentChange,
  links,
  onLinkChange,
  onAddLink,
  onRemoveLink,
  files,
  onFilesChange,
  onFileRemove,
  isUploading,
  isSubmitting,
  error,
  onSubmit,
  onCancel,
}) {
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <button type="button" onClick={onCancel} className="text-xs font-semibold text-slate-500 hover:text-slate-900">
        ← К заданию
      </button>
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-slate-900">{task.number} {task.title}</h2>
        <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-800">В работе</span>
      </div>
      <SubmitTaskModal
        task={task}
        comment={comment}
        onCommentChange={onCommentChange}
        links={links}
        onLinkChange={onLinkChange}
        onAddLink={onAddLink}
        onRemoveLink={onRemoveLink}
        files={files}
        onFilesChange={onFilesChange}
        onFileRemove={onFileRemove}
        isUploading={isUploading}
        isSubmitting={isSubmitting}
        error={error}
        onSubmit={onSubmit}
        onCancel={onCancel}
      />
    </div>
  );
}
