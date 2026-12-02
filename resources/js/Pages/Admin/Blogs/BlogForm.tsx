import React, { useCallback } from "react";
import { BlogCoreFieldsCard } from "@/Components/Admin/Blogs/BlogCoreFieldsCard";
import { BlogCoverMediaCard } from "@/Components/Admin/Blogs/BlogCoverMediaCard";
import { BlogPublishingCard } from "@/Components/Admin/Blogs/BlogPublishingCard";
import { BlogSeoCard } from "@/Components/Admin/Blogs/BlogSeoCard";
import { BlogTaxonomyCard } from "@/Components/Admin/Blogs/BlogTaxonomyCard";
import { BlogFormProps } from "@/Components/Admin/Blogs/types";
import { useBlogForm } from "@/Components/Admin/Blogs/useBlogForm";
import { useCoverImageUpload } from "@/Components/Admin/Blogs/useCoverImageUpload";

export type {
    BlogFormData,
    BlogFormMode,
    BlogFormProps,
    BlogStatus,
} from "@/Components/Admin/Blogs/types";

export function BlogForm({
    mode,
    blog,
    categories = [],
    authors = [],
}: BlogFormProps) {
    const form = useBlogForm({ mode, blog, categories, authors });

    const handleCoverImageChange = useCallback(
        (url: string) => form.setField("cover_image", url),
        [form.setField]
    );

    const coverUpload = useCoverImageUpload({
        coverImage: form.data.cover_image,
        onCoverImageChange: handleCoverImageChange,
    });

    return (
        <form onSubmit={form.handleSubmit} className="space-y-8">
            {form.isDirty && (
                <div className="flex items-center justify-between p-3 rounded-lg border border-primary/30 bg-primary-soft text-ink-2 text-xs">
                    <span className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                        You have unsaved changes in this blog post.
                    </span>
                    <span className="text-subtle">
                        Remember to commit your changes.
                    </span>
                </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                <div className="lg:col-span-8 space-y-8">
                    <BlogCoreFieldsCard
                        isEdit={form.isEdit}
                        data={form.data}
                        errors={form.errors}
                        setField={form.setField}
                        isUrlCopied={form.isUrlCopied}
                        onGenerateSlug={form.handleGenerateSlug}
                        onCopyLiveUrl={form.handleCopyLiveUrl}
                    />

                    <BlogSeoCard
                        data={form.data}
                        onChange={form.handleSeoFieldChange}
                    />
                </div>

                <div className="lg:col-span-4 space-y-6">
                    <BlogTaxonomyCard
                        authors={authors}
                        categories={categories}
                        activeSubcategories={form.activeSubcategories}
                        authorId={form.data.author_id}
                        primaryCategoryId={form.primaryCategoryId}
                        subcategoryId={form.subcategoryId}
                        selectedAuthor={form.selectedAuthor}
                        selectedCategory={form.selectedCategory}
                        selectedSubcategory={form.selectedSubcategory}
                        tags={form.data.tags}
                        tagPills={form.tagPills}
                        errors={form.errors}
                        onAuthorChange={(val) => form.setField("author_id", val)}
                        onPrimaryCategoryChange={
                            form.handlePrimaryCategoryChange
                        }
                        onSubcategoryChange={form.handleSubcategoryChange}
                        onTagsChange={(val) => form.setField("tags", val)}
                    />

                    <BlogCoverMediaCard
                        title={form.data.title}
                        coverImage={form.data.cover_image}
                        error={form.errors.cover_image}
                        fileInputRef={coverUpload.fileInputRef}
                        imagePreviewError={coverUpload.imagePreviewError}
                        onImagePreviewError={() =>
                            coverUpload.setImagePreviewError(true)
                        }
                        isUploading={coverUpload.isUploading}
                        uploadError={coverUpload.uploadError}
                        onClearUploadError={coverUpload.clearUploadError}
                        isDragging={coverUpload.isDragging}
                        uploadedFileName={coverUpload.uploadedFileName}
                        onFileSelect={coverUpload.handleFileUpload}
                        onRemoveImage={coverUpload.handleRemoveImage}
                        onDragOver={coverUpload.handleDragOver}
                        onDragLeave={coverUpload.handleDragLeave}
                        onDrop={coverUpload.handleDrop}
                        onTriggerFilePicker={coverUpload.triggerFilePicker}
                    />

                    <BlogPublishingCard
                        isEdit={form.isEdit}
                        blogSlug={blog?.slug}
                        status={form.data.status}
                        isFeatured={form.data.is_featured}
                        processing={form.processing}
                        onStatusChange={(val) => form.setField("status", val)}
                        onFeaturedChange={(checked) =>
                            form.setField("is_featured", checked)
                        }
                    />
                </div>
            </div>
        </form>
    );
}
