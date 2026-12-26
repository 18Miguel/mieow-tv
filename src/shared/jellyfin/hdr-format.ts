const NAMES: Readonly<Partial<Record<string, string>>> = {
  HDR10Plus: 'HDR10+',
  DOVI: 'Dolby Vision',
  DOVIWithHDR10: 'Dolby Vision, HDR10',
  DOVIWithHLG: 'Dolby Vision, HLG',
  DOVIWithSDR: 'Dolby Vision, SDR',
  DOVIWithEL: 'Dolby Vision (EL)',
  DOVIWithHDR10Plus: 'Dolby Vision, HDR10+',
  DOVIWithELHDR10Plus: 'Dolby Vision (EL), HDR10+'
}

function hdrFormat(videoRangeType: string | undefined): string | null {
  if (!videoRangeType || videoRangeType === 'Unknown') return null
  return NAMES[videoRangeType] ?? videoRangeType
}

export { hdrFormat }
