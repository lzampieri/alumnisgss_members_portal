<?php

namespace App\Policies;

use App\Models\Document;
use App\Models\File;
use App\Models\FormResponse;
use App\Models\Newsletter;
use App\Models\Resource;
use App\Models\Person;
use App\Models\Reimbursement;
use Illuminate\Auth\Access\HandlesAuthorization;
use Illuminate\Support\Facades\Auth;

class FilePolicy
{
    use HandlesAuthorization;

    /**
     * Determine whether the person can view the model.
     *
     * @param  \App\Models\Person  $user
     * @param  \App\Models\Resource  $resource
     * @return \Illuminate\Auth\Access\Response|bool
     */
    public function view(?Person $user, File $file)
    {
        $file->loadMissing('parent');
        $parent_type = $file->parent_type;

        // Resource
        if ($parent_type == Resource::class) {
            $resource = $file->parent;
            /** @var Resource $resource */

            // Assert that the resource can be seen
            if (!(new ResourcePolicy())->view($user, $resource, $file)) // Cannot use $user->can since $user can be null!
                return false;

            // Assert that the file is actually present in the resource
            $resource_blocks = json_decode($resource->content, true);

            foreach ($resource_blocks as $block) {
                if ($block['type'] == 'file') {
                    if ($block['fileHandle'] == $file->handle)
                        return true;
                }
                if ($block['type'] == 'pdf') {
                    if ($block['fileHandle'] == $file->handle)
                        return true;
                }
                if ($block['type'] == 'image') {
                    if ($block['imageHandle'] == $file->handle)
                        return true;
                }
                if ($user && $user->can('edit', $resource)) // if the person can edit the resource, but must check $user not to be null!
                    return true;
            }
        }

        // Document
        if ($parent_type == Document::class) {
            return false;
            // Document cannot be seen from here, but must be seen from the document app
            // which will add the footer and everything else
        }

        // Newsletter
        if ($parent_type == Newsletter::class) {
            return $user && (new NewsletterPolicy())->view($user, $file->parent);
        }

        // Reimbursement
        if ($parent_type == Reimbursement::class) {
            return $user && (new ReimbursementPolicy())->view($user, $file->parent);
        }

        // Form response
        if ($parent_type == FormResponse::class) {
            return $user && (new ResourcePolicy())->viewResponses($user, $file->parent->resource);
        }

        return false;
    }
}
