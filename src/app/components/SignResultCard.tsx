import { useEffect, useState } from 'react';
import { Progress } from '@radix-ui/react-progress';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from './ui/dialog';

interface SignResultCardProps {
  imageUrl: string;
  bbox?: number[];
  code: string;
  name: string;
  meaning?: string | null;
  actionRequired?: string | null;
  legalReference?: string | null;
  speedLimit?: number | null;
  confidence: number;
  category: 'Cấm' | 'Nguy hiểm' | 'Hiệu lệnh' | 'Chỉ dẫn';
}

const categoryStyles = {
  Cấm: { bg: '#FDEDEC', text: '#A93226' },
  'Nguy hiểm': { bg: '#FEF3E2', text: '#B8770F' },
  'Hiệu lệnh': { bg: '#E8F3FC', text: '#0A5A9E' },
  'Chỉ dẫn': { bg: '#E9F7EF', text: '#1A7A42' },
};

function cropImageByBbox(imageUrl: string, bbox?: number[]): Promise<string | null> {
  return new Promise((resolve) => {
    if (!imageUrl || !bbox || bbox.length < 4) {
      resolve(null);
      return;
    }

    const image = new Image();
    image.crossOrigin = 'anonymous';
    image.onload = () => {
      const [x1, y1, x2, y2] = bbox;
      const boxWidth = Math.max(x2 - x1, 1);
      const boxHeight = Math.max(y2 - y1, 1);
      const padding = Math.max(boxWidth, boxHeight) * 0.6;
      const cropX = Math.max(0, x1 - padding);
      const cropY = Math.max(0, y1 - padding);
      const cropRight = Math.min(image.naturalWidth, x2 + padding);
      const cropBottom = Math.min(image.naturalHeight, y2 + padding);
      const cropWidth = Math.max(cropRight - cropX, 1);
      const cropHeight = Math.max(cropBottom - cropY, 1);

      const canvas = document.createElement('canvas');
      canvas.width = 260;
      canvas.height = 260;
      const context = canvas.getContext('2d');
      if (!context) {
        resolve(null);
        return;
      }

      context.fillStyle = '#F5F8FC';
      context.fillRect(0, 0, canvas.width, canvas.height);
      const scale = Math.min(canvas.width / cropWidth, canvas.height / cropHeight);
      const drawWidth = cropWidth * scale;
      const drawHeight = cropHeight * scale;
      const drawX = (canvas.width - drawWidth) / 2;
      const drawY = (canvas.height - drawHeight) / 2;

      context.imageSmoothingEnabled = true;
      context.imageSmoothingQuality = 'high';
      context.drawImage(image, cropX, cropY, cropWidth, cropHeight, drawX, drawY, drawWidth, drawHeight);
      resolve(canvas.toDataURL('image/jpeg', 0.92));
    };
    image.onerror = () => resolve(null);
    image.src = imageUrl;
  });
}

function formatBbox(bbox?: number[]) {
  if (!bbox || bbox.length < 4) return 'Không có dữ liệu';
  return bbox.map((value) => Math.round(value * 100) / 100).join(', ');
}

function DetailRow({ label, value }: { label: string; value?: string | number | null }) {
  if (value === undefined || value === null || value === '') return null;
  return (
    <div
      className="grid gap-1 rounded-md px-3 py-2"
      style={{ background: '#F7F9FC', border: '1px solid rgba(0, 0, 0, 0.06)' }}
    >
      <div style={{ fontSize: '12px', color: '#7A7A92' }}>{label}</div>
      <div style={{ fontSize: '14px', color: '#1A1A2E', lineHeight: 1.5 }}>{value}</div>
    </div>
  );
}

export function SignResultCard({
  imageUrl,
  bbox,
  code,
  name,
  meaning,
  actionRequired,
  legalReference,
  speedLimit,
  confidence,
  category,
}: SignResultCardProps) {
  const [previewUrl, setPreviewUrl] = useState(imageUrl);
  const categoryStyle = categoryStyles[category];
  const confidenceColor = confidence >= 85 ? '#27AE60' : confidence >= 60 ? '#F5A623' : '#E74C3C';

  useEffect(() => {
    let cancelled = false;
    setPreviewUrl(imageUrl);
    cropImageByBbox(imageUrl, bbox).then((croppedUrl) => {
      if (!cancelled && croppedUrl) {
        setPreviewUrl(croppedUrl);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [imageUrl, bbox]);

  return (
    <div
      className="rounded-lg p-5"
      style={{
        background: '#FFFFFF',
        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.08)',
        width: 'min(320px, 100%)',
      }}
    >
      {/* Sign image */}
      <div className="flex justify-center mb-3">
        <div
          className="rounded-lg overflow-hidden"
          style={{
            width: '164px',
            height: '164px',
            border: '1px solid rgba(0, 0, 0, 0.1)',
            background: '#F5F8FC',
          }}
        >
          <img src={previewUrl} alt={name} className="w-full h-full object-contain" />
        </div>
      </div>

      {/* Sign code */}
      <div
        className="text-center mb-2"
        style={{
          fontFamily: 'JetBrains Mono, monospace',
          fontSize: '12px',
          color: '#9A9AAF',
        }}
      >
        {code}
      </div>

      {/* Sign name */}
      <h3
        className="text-center mb-3"
        style={{
          fontSize: '15px',
          fontWeight: 600,
          color: '#1A1A2E',
        }}
      >
        {name}
      </h3>

      {/* Confidence bar */}
      <div className="mb-3">
        <div className="flex items-center justify-between mb-1">
          <span style={{ fontSize: '12px', color: '#5A5A72' }}>Độ chính xác:</span>
          <span style={{ fontSize: '12px', fontWeight: 500, color: confidenceColor }}>
            {confidence}%
          </span>
        </div>
        <Progress
          value={confidence}
          className="h-1.5 w-full overflow-hidden rounded-full"
          style={{ background: 'rgba(0, 0, 0, 0.08)' }}
        >
          <div
            className="h-full transition-all"
            style={{
              width: `${confidence}%`,
              background: confidenceColor,
            }}
          />
        </Progress>
      </div>

      {/* Category badge */}
      <div className="flex justify-center mb-4">
        <span
          className="px-3 py-1 rounded-full"
          style={{
            background: categoryStyle.bg,
            color: categoryStyle.text,
            fontSize: '12px',
            fontWeight: 500,
          }}
        >
          {category}
        </span>
      </div>

      {/* Action buttons */}
      <div className="flex gap-2">
        <Dialog>
          <DialogTrigger asChild>
            <button
              className="flex-1 py-2 rounded-lg border transition-all hover:bg-gray-50"
              style={{
                borderColor: 'rgba(0, 0, 0, 0.15)',
                fontSize: '13px',
                color: '#1A1A2E',
                fontWeight: 500,
              }}
            >
              Xem chi tiết
            </button>
          </DialogTrigger>
          <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-3xl">
            <DialogHeader>
              <DialogTitle>
                {code} - {name}
              </DialogTitle>
            </DialogHeader>

            <div className="grid gap-4 md:grid-cols-[260px_1fr]">
              <div className="grid gap-3">
                <div
                  className="rounded-lg overflow-hidden"
                  style={{
                    width: '100%',
                    aspectRatio: '1 / 1',
                    background: '#F5F8FC',
                    border: '1px solid rgba(0, 0, 0, 0.1)',
                  }}
                >
                  <img src={previewUrl} alt={`Vùng biển ${code}`} className="w-full h-full object-contain" />
                </div>
                {imageUrl && (
                  <div
                    className="rounded-lg overflow-hidden"
                    style={{
                      background: '#F5F8FC',
                      border: '1px solid rgba(0, 0, 0, 0.1)',
                    }}
                  >
                    <img src={imageUrl} alt="Ảnh gốc" className="w-full max-h-48 object-contain" />
                  </div>
                )}
              </div>

              <div className="grid gap-3">
                <div className="grid grid-cols-2 gap-3">
                  <DetailRow label="Mã biển" value={code} />
                  <DetailRow label="Nhóm biển" value={category} />
                  <DetailRow label="Độ tin cậy" value={`${confidence}%`} />
                  <DetailRow label="Tọa độ bbox" value={formatBbox(bbox)} />
                  {speedLimit ? <DetailRow label="Tốc độ đọc được" value={`${speedLimit} km/h`} /> : null}
                </div>
                <DetailRow label="Ý nghĩa" value={meaning || 'Chưa có mô tả ý nghĩa trong cơ sở tri thức.'} />
                <DetailRow label="Hướng dẫn cần tuân theo" value={actionRequired || 'Cần quan sát và tuân thủ đúng nội dung biển báo.'} />
                <DetailRow label="Căn cứ pháp lý" value={legalReference || 'Chưa có căn cứ pháp lý trong cơ sở tri thức.'} />
              </div>
            </div>
          </DialogContent>
        </Dialog>
        <button
          className="flex-1 py-2 rounded-lg border transition-all hover:bg-gray-50"
          style={{
            borderColor: 'rgba(0, 0, 0, 0.15)',
            fontSize: '13px',
            color: '#1A1A2E',
            fontWeight: 500,
          }}
        >
          Tra cứu văn bản
        </button>
      </div>
    </div>
  );
}
