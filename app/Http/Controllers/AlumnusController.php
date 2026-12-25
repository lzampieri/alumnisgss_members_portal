<?php

namespace App\Http\Controllers;

use App\Models\ADetailsType;
use App\Models\Alumnus;
use App\Models\File;
use App\Models\Person;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Mail\Mailables\Attachment;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class AlumnusController extends Controller
{

    // Specific tools for alumnus, like the members list and the members schema

    public function membersList()
    {
        $this->authorize('viewPublicStatus', Person::class);

        $data = Person::where('coorte', '>', 0)
            ->whereIn('status', Alumnus::public_status)
            ->orderBy('coorte')
            ->orderBy('surname')->orderBy('name')
            ->get()
            ->groupBy('coorte');
        $counts = Person::where('coorte', '>', 0)
            ->select('status', DB::raw('COUNT(*) as count'))
            ->whereIn('status', Alumnus::public_status)
            ->groupBy('status')
            ->pluck('count', 'status');

        return Inertia::render('Members/List', ['data' => $data, 'counts' => $counts]);
    }

    public function membersCounters()
    {
        $this->authorize('viewPublicStatus', Person::class);

        $members = Person::where('coorte', '>', 0)->where('status', 'member')->count();
        $students = Person::where('coorte', '>', 0)->where('status', 'student_member')->count();

        return response()->json([
            'members' => $members,
            'student_members' => $students
        ]);
    }

    private function commonRegistryParams()
    {
        return [
            'canImport' => Auth::user()->can('import', Person::class),
        ];
    }

    public function schema()
    {
        $this->authorize('viewAnyAlumnus', Person::class);

        $data = Person::where('coorte', '>', 0)
            ->orderBy('coorte')
            ->orderBy('surname')->orderBy('name')
            ->get()
            ->append('pending_ratifications_count')
            ->groupBy('coorte');

        return Inertia::render(
            'Members/Schema',
            [
                'data' => $data,
            ] + $this->commonRegistryParams()
        );
    }

    public function table()
    {
        $this->authorize('viewAnyAlumnus', Person::class);

        $alumni = Person::where('coorte', '>', 0)
            ->orderBy('coorte')
            ->orderBy('surname')->orderBy('name')
            ->get()
            ->append('a_details_keyd')
            ->append('pending_ratifications_count');
        $adtlist = ADetailsType::allOrdered();

        return Inertia::render(
            'Members/Table',
            [
                'data' => $alumni,
                'adtlist' => $adtlist,
            ] + $this->commonRegistryParams()
        );
    }

    public function enroll()
    {
        return Inertia::render(
            'Members/Enroll'
        );
    }

    public function enroll_post(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string',
            'surname' => 'required|string',
            'coorte' => 'required|string',
            'class' => 'required|string',
            'type' => 'required|in:Bando quinquennale,Bando magistrale,Bando dottorati',
            'role' => 'required|in:pre_enrolled,student_member,member',
            'email' => 'required|email',
            'province' => 'nullable|string',
            'degree' => 'nullable|string',
            'master' => 'nullable|string',
            'id' => 'required|file|mimes:' . implode(",", ["pdf", ...File::ALLOWED_IMAGES_FORMATS]),
            'note' => 'nullable|string'
        ]);

        // Load the file from the archive and start populating it
        \define('K_PATH_FONTS', substr(app_path(), 0, -3) . "storage/fonts");
        $pdf = new \Com\Tecnick\Pdf\Tcpdf(
            'mm',
            true,
            false,
            true,
            '',
            null,
            [
                'allowedPaths' => [storage_path(), dirname($validated['id']->getRealPath())]
            ]
        );
        $sourceId = $pdf->setImportSourceFile(storage_path("app/utils/ModuloIscrizione.pdf"));
        // $pageCount = $pdf->getSourcePageCount($sourceId);
        $pdf->appendDocument($sourceId);

        $bfont = $pdf->font->insert($pdf->pon, 'helvetica', '', 10);
        $pdf->page->addContent($bfont['out'], pid: 0);
        // $pdf->page->addContent($pdf->color->getPdfColor('rgb(255,0,0)'), pid: 0);

        // for ($i = 0; $i < $pdf->page->getPage(0)['height']; $i += 5) {
        //     $pdf->addTextCellXY(
        //         txt: $i,
        //         pid: 0,
        //         posx: 10,
        //         posy: $i,
        //         width: $pdf->page->getPage(0)['width'],
        //         halign: 'L',
        //         fill: true,
        //         stroke: false,
        //         drawcell: false
        //     );
        // }

        // for ($i = 0; $i < $pdf->page->getPage(0)['width']; $i += 5) {
        //     $pdf->addTextCellXY(
        //         txt: $i,
        //         pid: 0,
        //         posx: $i,
        //         posy: 100,
        //         width: $pdf->page->getPage(0)['width'],
        //         halign: 'L',
        //         fill: true,
        //         stroke: false,
        //         drawcell: false
        //     );
        // }

        $coordinates = json_decode(file_get_contents(storage_path('app/utils/ModuloIscrizione.json')), true);

        $validated['sign1'] = "Padova, " . Carbon::today()->format("d/m/Y");
        $validated['sign2'] = "Firma sostituita da identificazione\ncon documento allegato in calce";

        foreach ($validated as $k => $v) {
            if (strlen($v) == 0)
                continue;
            if (array_key_exists($k, $coordinates)) {

                if (array_key_exists("options", $coordinates[$k])) {
                    if (($pos = array_search($v, $coordinates[$k]["options"])) !== FALSE) {
                        $pdf->page->addContent($pdf->color->getPdfColor('rgb(0,0,180)'), pid: $coordinates[$k]['page'][$pos]);
                        $pdf->addTextCellXY(
                            txt: "x",
                            pid: $coordinates[$k]['page'][$pos],
                            posx: $coordinates[$k]['x'][$pos],
                            posy: $coordinates[$k]['y'][$pos],
                            width: $pdf->page->getPage(0)['width'],
                            halign: 'L',
                            fill: true,
                            stroke: false,
                            drawcell: false
                        );
                    }
                } else {
                    $pdf->page->addContent($pdf->color->getPdfColor('rgb(0,0,180)'), pid: $coordinates[$k]['page']);
                    $pdf->addTextCellXY(
                        txt: $v,
                        pid: $coordinates[$k]['page'],
                        posx: $coordinates[$k]['x'],
                        posy: $coordinates[$k]['y'],
                        width: $pdf->page->getPage(0)['width'],
                        halign: 'L',
                        fill: true,
                        stroke: false,
                        drawcell: false
                    );
                }
            }
        }

        // Identity document
        $file = $validated['id'];
        if (str_ends_with($file->getClientOriginalExtension(), 'pdf')) {
            // It's a PDF, import it!
            $sourceId = $pdf->setImportSourceFile($file);
            $pdf->appendDocument($sourceId);
        } else {
            // It's an image, create a page!
            $px_to_cm = 0.085;
            $iid = $pdf->image->add($file);
            $key = $pdf->image->getKey($file);
            $dim = $pdf->image->getImageDimensionsByKey($key);
            $out = $pdf->image->getSetImage($iid, 0, 0, $dim['width'] * $px_to_cm, $dim['height'] * $px_to_cm, $dim['height'] * $px_to_cm);
            $pdf->addPage([
                'width' => $dim['width'] * $px_to_cm,
                'height' => $dim['height'] * $px_to_cm
            ]);
            $pdf->page->addContent($out);
        }

        // Send the email
        MailerController::sendEmail(
            ['soci@alumniscuolagalileiana.it', $validated['email']],
            "Richiesta di iscrizione all'associazione",
            "A chi di competenza\n\nCon la presente {$validated['name']} {$validated['surname']} richiede l'iscrizione all'Associazione Alumni della Scuola Galileiana.\n\n{$validated['note']}\nCordialmente,\n\nemail generata automaticamente dal Portale Soci",
            $validated['email'],
            'webmaster@alumniscuolagalileiana.it',
            [
                Attachment::fromData(
                    fn() => $pdf->getOutPDFString(),
                    $validated['surname'] . '.pdf'
                )->withMime('application/pdf'),
            ]
        );

        return redirect()->back()->with('successDialogs',["La richiesta è stata inviata, controlla la tua email!"]);
    }
}
