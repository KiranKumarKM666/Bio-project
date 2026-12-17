// Reference 3D protein motif anatomy slices extracted from experimental 1.8 A Ubiquitin crystal coordinates (PDB: 1UBQ).
// Used in Sequence-Only / Overview mode so users can inspect every atomic part clearly before or alongside a full fold.

export type MotifId = 'helix' | 'sheet' | 'turn';
export type MotifPartId = 'all' | 'backbone' | 'hbonds' | 'sidechains' | 'detail';

export interface HBondSegment {
  fromLabel: string;
  toLabel: string;
  dist: number;
  from: [number, number, number];
  to: [number, number, number];
  resiA: number;
  resiB: number;
}

export interface MotifCallout {
  text: string;
  xyz: [number, number, number];
  color: string;
}

export interface MotifPartSpec {
  id: MotifPartId;
  label: string;
  summary: string;
  focusResi?: number[];
}

export interface MotifSpec {
  id: MotifId;
  badge: string;
  title: string;
  sourceNote: string;
  summary: string;
  metrics: { label: string; value: string }[];
  accent: string;
  pdb: string;
  hbonds: HBondSegment[];
  callouts: MotifCallout[];
  parts: MotifPartSpec[];
}

export const REFERENCE_MOTIFS: Record<MotifId, MotifSpec> = {
  "helix": {
    "id": "helix",
    "badge": "H · Alpha-Helix",
    "title": "Right-Handed Alpha-Helix (1UBQ A:23–34)",
    "sourceNote": "Experimental 1.8 Å crystal coordinates · Ubiquitin residues ILE 23–GLU 34",
    "summary": "Coiled right-handed polypeptide spiral stabilized by regular i to i+4 backbone hydrogen bonds along the helix axis while sidechains radiate outward.",
    "metrics": [
      {
        "label": "Repeat",
        "value": "3.6 res/turn"
      },
      {
        "label": "Rise / Pitch",
        "value": "1.5 Å / 5.4 Å"
      },
      {
        "label": "H-Bonding",
        "value": "O(i) ··· N(i+4)"
      }
    ],
    "accent": "#c8374b",
    "pdb": "HELIX    1  H1 ILE A   23  GLU A   34  1                                  12    \nATOM    171  N   ILE A  23      31.113  20.863  15.860  1.00  8.32           N  \nATOM    172  CA  ILE A  23      31.288  22.201  16.417  1.00  9.92           C  \nATOM    173  C   ILE A  23      32.776  22.519  16.577  1.00 10.01           C  \nATOM    174  O   ILE A  23      33.233  23.659  16.384  1.00  8.71           O  \nATOM    175  CB  ILE A  23      30.520  22.300  17.764  1.00 10.78           C  \nATOM    176  CG1 ILE A  23      29.006  22.043  17.442  1.00 11.38           C  \nATOM    177  CG2 ILE A  23      30.832  23.699  18.358  1.00 10.90           C  \nATOM    178  CD1 ILE A  23      28.407  22.948  16.366  1.00 12.30           C  \nATOM    179  N   GLU A  24      33.548  21.526  16.950  1.00  9.54           N  \nATOM    180  CA  GLU A  24      35.031  21.722  17.069  1.00 11.81           C  \nATOM    181  C   GLU A  24      35.615  22.190  15.759  1.00 11.14           C  \nATOM    182  O   GLU A  24      36.532  23.046  15.724  1.00 10.62           O  \nATOM    183  CB  GLU A  24      35.667  20.383  17.447  1.00 19.24           C  \nATOM    184  CG  GLU A  24      37.128  20.293  17.872  1.00 27.76           C  \nATOM    185  CD  GLU A  24      37.561  18.851  18.082  1.00 32.92           C  \nATOM    186  OE1 GLU A  24      37.758  18.024  17.195  1.00 34.80           O  \nATOM    187  OE2 GLU A  24      37.628  18.599  19.313  1.00 36.51           O  \nATOM    188  N   ASN A  25      35.139  21.624  14.662  1.00  9.43           N  \nATOM    189  CA  ASN A  25      35.590  21.945  13.302  1.00 10.96           C  \nATOM    190  C   ASN A  25      35.238  23.382  12.920  1.00  9.68           C  \nATOM    191  O   ASN A  25      36.066  24.109  12.333  1.00  9.33           O  \nATOM    192  CB  ASN A  25      35.064  20.957  12.255  1.00 16.78           C  \nATOM    193  CG  ASN A  25      35.541  21.418  10.871  1.00 22.31           C  \nATOM    194  OD1 ASN A  25      36.772  21.623  10.676  1.00 25.66           O  \nATOM    195  ND2 ASN A  25      34.628  21.595   9.920  1.00 24.70           N  \nATOM    196  N   VAL A  26      34.007  23.745  13.250  1.00  6.52           N  \nATOM    197  CA  VAL A  26      33.533  25.097  12.978  1.00  5.53           C  \nATOM    198  C   VAL A  26      34.441  26.099  13.684  1.00  4.42           C  \nATOM    199  O   VAL A  26      34.883  27.090  13.093  1.00  3.40           O  \nATOM    200  CB  VAL A  26      32.060  25.257  13.364  1.00  3.86           C  \nATOM    201  CG1 VAL A  26      31.684  26.749  13.342  1.00  7.25           C  \nATOM    202  CG2 VAL A  26      31.152  24.421  12.477  1.00  8.12           C  \nATOM    203  N   LYS A  27      34.734  25.822  14.949  1.00  2.64           N  \nATOM    204  CA  LYS A  27      35.596  26.715  15.736  1.00  4.14           C  \nATOM    205  C   LYS A  27      36.975  26.826  15.107  1.00  5.58           C  \nATOM    206  O   LYS A  27      37.579  27.926  15.159  1.00  4.11           O  \nATOM    207  CB  LYS A  27      35.715  26.203  17.172  1.00  3.97           C  \nATOM    208  CG  LYS A  27      34.343  26.445  17.898  1.00  7.45           C  \nATOM    209  CD  LYS A  27      34.509  26.077  19.360  1.00  9.02           C  \nATOM    210  CE  LYS A  27      33.206  26.311  20.122  1.00 12.90           C  \nATOM    211  NZ  LYS A  27      33.455  25.910  21.546  1.00 15.47           N  \nATOM    212  N   ALA A  28      37.499  25.743  14.571  1.00  6.61           N  \nATOM    213  CA  ALA A  28      38.794  25.761  13.880  1.00  7.74           C  \nATOM    214  C   ALA A  28      38.728  26.591  12.611  1.00  9.17           C  \nATOM    215  O   ALA A  28      39.704  27.346  12.277  1.00 11.45           O  \nATOM    216  CB  ALA A  28      39.285  24.336  13.566  1.00  7.68           C  \nATOM    217  N   LYS A  29      37.633  26.543  11.867  1.00  8.96           N  \nATOM    218  CA  LYS A  29      37.471  27.391  10.668  1.00  7.90           C  \nATOM    219  C   LYS A  29      37.441  28.882  11.052  1.00  6.92           C  \nATOM    220  O   LYS A  29      38.020  29.772  10.382  1.00  6.87           O  \nATOM    221  CB  LYS A  29      36.193  27.058   9.911  1.00 10.28           C  \nATOM    222  CG  LYS A  29      36.153  25.620   9.409  1.00 14.94           C  \nATOM    223  CD  LYS A  29      34.758  25.280   8.900  1.00 19.69           C  \nATOM    224  CE  LYS A  29      34.793  24.264   7.767  1.00 22.63           C  \nATOM    225  NZ  LYS A  29      34.914  24.944   6.441  1.00 24.98           N  \nATOM    226  N   ILE A  30      36.811  29.170  12.192  1.00  4.57           N  \nATOM    227  CA  ILE A  30      36.731  30.570  12.645  1.00  5.58           C  \nATOM    228  C   ILE A  30      38.148  30.981  13.069  1.00  7.26           C  \nATOM    229  O   ILE A  30      38.544  32.150  12.856  1.00  9.46           O  \nATOM    230  CB  ILE A  30      35.708  30.776  13.806  1.00  5.36           C  \nATOM    231  CG1 ILE A  30      34.228  30.630  13.319  1.00  2.94           C  \nATOM    232  CG2 ILE A  30      35.874  32.138  14.512  1.00  2.78           C  \nATOM    233  CD1 ILE A  30      33.284  30.504  14.552  1.00  2.00           C  \nATOM    234  N   GLN A  31      38.883  30.110  13.713  1.00  7.06           N  \nATOM    235  CA  GLN A  31      40.269  30.508  14.115  1.00  8.67           C  \nATOM    236  C   GLN A  31      41.092  30.808  12.851  1.00 10.90           C  \nATOM    237  O   GLN A  31      41.828  31.808  12.681  1.00  9.63           O  \nATOM    238  CB  GLN A  31      40.996  29.399  14.865  1.00  9.12           C  \nATOM    239  CG  GLN A  31      42.445  29.848  15.182  1.00 10.76           C  \nATOM    240  CD  GLN A  31      43.090  28.828  16.095  1.00 13.78           C  \nATOM    241  OE1 GLN A  31      42.770  27.655  15.906  1.00 14.48           O  \nATOM    242  NE2 GLN A  31      43.898  29.252  17.050  1.00 14.76           N  \nATOM    243  N   ASP A  32      41.001  29.878  11.931  1.00 10.93           N  \nATOM    244  CA  ASP A  32      41.718  30.022  10.643  1.00 14.01           C  \nATOM    245  C   ASP A  32      41.399  31.338   9.967  1.00 14.04           C  \nATOM    246  O   ASP A  32      42.260  32.036   9.381  1.00 13.39           O  \nATOM    247  CB  ASP A  32      41.398  28.780   9.810  1.00 18.01           C  \nATOM    248  CG  ASP A  32      42.626  28.557   8.928  1.00 24.33           C  \nATOM    249  OD1 ASP A  32      43.666  28.262   9.539  1.00 26.29           O  \nATOM    250  OD2 ASP A  32      42.430  28.812   7.728  1.00 25.17           O  \nATOM    251  N   LYS A  33      40.117  31.750   9.988  1.00 14.22           N  \nATOM    252  CA  LYS A  33      39.808  32.994   9.233  1.00 14.00           C  \nATOM    253  C   LYS A  33      39.837  34.271   9.995  1.00 12.37           C  \nATOM    254  O   LYS A  33      40.164  35.323   9.345  1.00 12.17           O  \nATOM    255  CB  LYS A  33      38.615  32.801   8.320  1.00 18.62           C  \nATOM    256  CG  LYS A  33      37.220  32.822   8.827  1.00 24.00           C  \nATOM    257  CD  LYS A  33      36.351  33.613   7.838  1.00 27.61           C  \nATOM    258  CE  LYS A  33      36.322  32.944   6.477  1.00 27.64           C  \nATOM    259  NZ  LYS A  33      35.768  33.945   5.489  1.00 30.06           N  \nATOM    260  N   GLU A  34      39.655  34.335  11.285  1.00 10.11           N  \nATOM    261  CA  GLU A  34      39.676  35.547  12.072  1.00 10.07           C  \nATOM    262  C   GLU A  34      40.675  35.527  13.200  1.00  9.32           C  \nATOM    263  O   GLU A  34      40.814  36.528  13.911  1.00 11.61           O  \nATOM    264  CB  GLU A  34      38.290  35.814  12.698  1.00 14.77           C  \nATOM    265  CG  GLU A  34      37.156  35.985  11.688  1.00 18.75           C  \nATOM    266  CD  GLU A  34      37.192  37.361  11.033  1.00 22.28           C  \nATOM    267  OE1 GLU A  34      37.519  38.360  11.645  1.00 21.95           O  \nATOM    268  OE2 GLU A  34      36.861  37.320   9.822  1.00 25.19           O  \nEND",
    "hbonds": [
      {
        "fromLabel": "ILE 23 O",
        "toLabel": "LYS 27 N",
        "dist": 3.0,
        "from": [
          33.233,
          23.659,
          16.384
        ],
        "to": [
          34.734,
          25.822,
          14.949
        ],
        "resiA": 23,
        "resiB": 27
      },
      {
        "fromLabel": "GLU 24 O",
        "toLabel": "ALA 28 N",
        "dist": 3.09,
        "from": [
          36.532,
          23.046,
          15.724
        ],
        "to": [
          37.499,
          25.743,
          14.571
        ],
        "resiA": 24,
        "resiB": 28
      },
      {
        "fromLabel": "ASN 25 O",
        "toLabel": "LYS 29 N",
        "dist": 2.93,
        "from": [
          36.066,
          24.109,
          12.333
        ],
        "to": [
          37.633,
          26.543,
          11.867
        ],
        "resiA": 25,
        "resiB": 29
      },
      {
        "fromLabel": "VAL 26 O",
        "toLabel": "ILE 30 N",
        "dist": 2.98,
        "from": [
          34.883,
          27.09,
          13.093
        ],
        "to": [
          36.811,
          29.17,
          12.192
        ],
        "resiA": 26,
        "resiB": 30
      },
      {
        "fromLabel": "LYS 27 O",
        "toLabel": "GLN 31 N",
        "dist": 2.93,
        "from": [
          37.579,
          27.926,
          15.159
        ],
        "to": [
          38.883,
          30.11,
          13.713
        ],
        "resiA": 27,
        "resiB": 31
      },
      {
        "fromLabel": "ALA 28 O",
        "toLabel": "ASP 32 N",
        "dist": 2.87,
        "from": [
          39.704,
          27.346,
          12.277
        ],
        "to": [
          41.001,
          29.878,
          11.931
        ],
        "resiA": 28,
        "resiB": 32
      },
      {
        "fromLabel": "LYS 29 O",
        "toLabel": "LYS 33 N",
        "dist": 2.91,
        "from": [
          38.02,
          29.772,
          10.382
        ],
        "to": [
          40.117,
          31.75,
          9.988
        ],
        "resiA": 29,
        "resiB": 33
      },
      {
        "fromLabel": "ILE 30 O",
        "toLabel": "GLU 34 N",
        "dist": 2.91,
        "from": [
          38.544,
          32.15,
          12.856
        ],
        "to": [
          39.655,
          34.335,
          11.285
        ],
        "resiA": 30,
        "resiB": 34
      }
    ],
    "callouts": [
      {
        "text": "N-Term (ILE 23)",
        "xyz": [
          31.288,
          22.201,
          16.417
        ],
        "color": "#c8374b"
      },
      {
        "text": "i → i+4 Core Axis (ALA 28)",
        "xyz": [
          38.794,
          25.761,
          13.88
        ],
        "color": "#0f766e"
      },
      {
        "text": "C-Term (GLU 34)",
        "xyz": [
          39.676,
          35.547,
          12.072
        ],
        "color": "#475569"
      }
    ],
    "parts": [
      {
        "id": "all",
        "label": "Complete Anatomy",
        "summary": "Backbone helical ribbon + N–H···O=C H-bonds + outward sidechains"
      },
      {
        "id": "backbone",
        "label": "Peptide Backbone & Cα",
        "summary": "Isolates the central amide N–Cα–C=O spiral and directional axis"
      },
      {
        "id": "hbonds",
        "label": "i → i+4 H-Bonds",
        "summary": "Highlights donor N(i+4) and acceptor O(i) pairs spaced 2.87–3.09 Å apart",
        "focusResi": [
          23,
          27,
          28,
          32
        ]
      },
      {
        "id": "sidechains",
        "label": "Radial Sidechains (R)",
        "summary": "Translucent core reveals sidechain R-groups radiating outward to avoid steric clash"
      },
      {
        "id": "detail",
        "label": "Peptide Bond (ASN 25–VAL 26)",
        "summary": "Zooms into the rigid planar peptide unit between adjacent residues",
        "focusResi": [
          25,
          26
        ]
      }
    ]
  },
  "sheet": {
    "id": "sheet",
    "badge": "E · Beta-Sheet",
    "title": "Antiparallel Beta-Hairpin Sheet (1UBQ A:1–17)",
    "sourceNote": "Experimental 1.8 Å crystal coordinates · Ubiquitin strands β1 (1–7) & β2 (10–17)",
    "summary": "Two extended pleated strands running in opposite directions, locked laterally by N–H···O=C hydrogen bonds with sidechains alternating above and below.",
    "metrics": [
      {
        "label": "Repeat",
        "value": "3.5 Å / residue"
      },
      {
        "label": "Topology",
        "value": "Antiparallel β1–β2"
      },
      {
        "label": "H-Bonding",
        "value": "Inter-strand O···N"
      }
    ],
    "accent": "#b45309",
    "pdb": "SHEET    1 BET 5 GLY A  10  VAL A  17  0                                        \nSHEET    2 BET 5 MET A   1  THR A   7 -1                                        \nATOM      1  N   MET A   1      27.340  24.430   2.614  1.00  9.67           N  \nATOM      2  CA  MET A   1      26.266  25.413   2.842  1.00 10.38           C  \nATOM      3  C   MET A   1      26.913  26.639   3.531  1.00  9.62           C  \nATOM      4  O   MET A   1      27.886  26.463   4.263  1.00  9.62           O  \nATOM      5  CB  MET A   1      25.112  24.880   3.649  1.00 13.77           C  \nATOM      6  CG  MET A   1      25.353  24.860   5.134  1.00 16.29           C  \nATOM      7  SD  MET A   1      23.930  23.959   5.904  1.00 17.17           S  \nATOM      8  CE  MET A   1      24.447  23.984   7.620  1.00 16.11           C  \nATOM      9  N   GLN A   2      26.335  27.770   3.258  1.00  9.27           N  \nATOM     10  CA  GLN A   2      26.850  29.021   3.898  1.00  9.07           C  \nATOM     11  C   GLN A   2      26.100  29.253   5.202  1.00  8.72           C  \nATOM     12  O   GLN A   2      24.865  29.024   5.330  1.00  8.22           O  \nATOM     13  CB  GLN A   2      26.733  30.148   2.905  1.00 14.46           C  \nATOM     14  CG  GLN A   2      26.882  31.546   3.409  1.00 17.01           C  \nATOM     15  CD  GLN A   2      26.786  32.562   2.270  1.00 20.10           C  \nATOM     16  OE1 GLN A   2      27.783  33.160   1.870  1.00 21.89           O  \nATOM     17  NE2 GLN A   2      25.562  32.733   1.806  1.00 19.49           N  \nATOM     18  N   ILE A   3      26.849  29.656   6.217  1.00  5.87           N  \nATOM     19  CA  ILE A   3      26.235  30.058   7.497  1.00  5.07           C  \nATOM     20  C   ILE A   3      26.882  31.428   7.862  1.00  4.01           C  \nATOM     21  O   ILE A   3      27.906  31.711   7.264  1.00  4.61           O  \nATOM     22  CB  ILE A   3      26.344  29.050   8.645  1.00  6.55           C  \nATOM     23  CG1 ILE A   3      27.810  28.748   8.999  1.00  4.72           C  \nATOM     24  CG2 ILE A   3      25.491  27.771   8.287  1.00  5.58           C  \nATOM     25  CD1 ILE A   3      27.967  28.087  10.417  1.00 10.83           C  \nATOM     26  N   PHE A   4      26.214  32.097   8.771  1.00  4.55           N  \nATOM     27  CA  PHE A   4      26.772  33.436   9.197  1.00  4.68           C  \nATOM     28  C   PHE A   4      27.151  33.362  10.650  1.00  5.30           C  \nATOM     29  O   PHE A   4      26.350  32.778  11.395  1.00  5.58           O  \nATOM     30  CB  PHE A   4      25.695  34.498   8.946  1.00  4.83           C  \nATOM     31  CG  PHE A   4      25.288  34.609   7.499  1.00  7.97           C  \nATOM     32  CD1 PHE A   4      24.147  33.966   7.038  1.00  6.69           C  \nATOM     33  CD2 PHE A   4      26.136  35.346   6.640  1.00  8.34           C  \nATOM     34  CE1 PHE A   4      23.812  34.031   5.677  1.00  9.10           C  \nATOM     35  CE2 PHE A   4      25.810  35.392   5.267  1.00 10.61           C  \nATOM     36  CZ  PHE A   4      24.620  34.778   4.853  1.00  8.90           C  \nATOM     37  N   VAL A   5      28.260  33.943  11.096  1.00  4.44           N  \nATOM     38  CA  VAL A   5      28.605  33.965  12.503  1.00  3.87           C  \nATOM     39  C   VAL A   5      28.638  35.461  12.900  1.00  4.93           C  \nATOM     40  O   VAL A   5      29.522  36.103  12.320  1.00  6.84           O  \nATOM     41  CB  VAL A   5      29.963  33.317  12.814  1.00  2.99           C  \nATOM     42  CG1 VAL A   5      30.211  33.394  14.304  1.00  5.28           C  \nATOM     43  CG2 VAL A   5      29.957  31.838  12.352  1.00  9.13           C  \nATOM     44  N   LYS A   6      27.751  35.867  13.740  1.00  6.04           N  \nATOM     45  CA  LYS A   6      27.691  37.315  14.143  1.00  6.12           C  \nATOM     46  C   LYS A   6      28.469  37.475  15.420  1.00  6.57           C  \nATOM     47  O   LYS A   6      28.213  36.753  16.411  1.00  5.76           O  \nATOM     48  CB  LYS A   6      26.219  37.684  14.307  1.00  7.45           C  \nATOM     49  CG  LYS A   6      25.884  39.139  14.615  1.00 11.12           C  \nATOM     50  CD  LYS A   6      24.348  39.296  14.642  1.00 14.54           C  \nATOM     51  CE  LYS A   6      23.865  40.723  14.749  1.00 18.84           C  \nATOM     52  NZ  LYS A   6      22.375  40.720  14.907  1.00 20.55           N  \nATOM     53  N   THR A   7      29.426  38.430  15.446  1.00  7.41           N  \nATOM     54  CA  THR A   7      30.225  38.643  16.662  1.00  7.48           C  \nATOM     55  C   THR A   7      29.664  39.839  17.434  1.00  8.75           C  \nATOM     56  O   THR A   7      28.850  40.565  16.859  1.00  8.58           O  \nATOM     57  CB  THR A   7      31.744  38.879  16.299  1.00  9.61           C  \nATOM     58  OG1 THR A   7      31.737  40.257  15.824  1.00 11.78           O  \nATOM     59  CG2 THR A   7      32.260  37.969  15.171  1.00  9.17           C  \nATOM     60  N   LEU A   8      30.132  40.069  18.642  1.00  9.84           N  \nATOM     61  CA  LEU A   8      29.607  41.180  19.467  1.00 14.15           C  \nATOM     62  C   LEU A   8      30.075  42.538  18.984  1.00 17.37           C  \nATOM     63  O   LEU A   8      29.586  43.570  19.483  1.00 17.01           O  \nATOM     64  CB  LEU A   8      29.919  40.890  20.938  1.00 16.63           C  \nATOM     65  CG  LEU A   8      29.183  39.722  21.581  1.00 18.88           C  \nATOM     66  CD1 LEU A   8      29.308  39.750  23.095  1.00 19.31           C  \nATOM     67  CD2 LEU A   8      27.700  39.721  21.228  1.00 18.59           C  \nATOM     68  N   THR A   9      30.991  42.571  17.998  1.00 18.33           N  \nATOM     69  CA  THR A   9      31.422  43.940  17.553  1.00 19.24           C  \nATOM     70  C   THR A   9      30.755  44.351  16.277  1.00 19.48           C  \nATOM     71  O   THR A   9      31.207  45.268  15.566  1.00 23.14           O  \nATOM     72  CB  THR A   9      32.979  43.918  17.445  1.00 18.97           C  \nATOM     73  OG1 THR A   9      33.174  43.067  16.265  1.00 20.24           O  \nATOM     74  CG2 THR A   9      33.657  43.319  18.672  1.00 19.70           C  \nATOM     75  N   GLY A  10      29.721  43.673  15.885  1.00 19.43           N  \nATOM     76  CA  GLY A  10      28.978  43.960  14.678  1.00 18.74           C  \nATOM     77  C   GLY A  10      29.604  43.507  13.393  1.00 17.62           C  \nATOM     78  O   GLY A  10      29.219  43.981  12.301  1.00 19.74           O  \nATOM     79  N   LYS A  11      30.563  42.623  13.495  1.00 13.56           N  \nATOM     80  CA  LYS A  11      31.191  42.012  12.331  1.00 11.91           C  \nATOM     81  C   LYS A  11      30.459  40.666  12.130  1.00 10.18           C  \nATOM     82  O   LYS A  11      30.253  39.991  13.133  1.00  9.10           O  \nATOM     83  CB  LYS A  11      32.672  41.717  12.505  1.00 13.43           C  \nATOM     84  CG  LYS A  11      33.280  41.086  11.227  1.00 16.69           C  \nATOM     85  CD  LYS A  11      34.762  40.799  11.470  1.00 17.92           C  \nATOM     86  CE  LYS A  11      35.614  40.847  10.240  1.00 20.81           C  \nATOM     87  NZ  LYS A  11      35.100  40.073   9.101  1.00 21.93           N  \nATOM     88  N   THR A  12      30.163  40.338  10.886  1.00  9.63           N  \nATOM     89  CA  THR A  12      29.542  39.020  10.653  1.00  9.85           C  \nATOM     90  C   THR A  12      30.494  38.261   9.729  1.00 11.66           C  \nATOM     91  O   THR A  12      30.849  38.850   8.706  1.00 12.33           O  \nATOM     92  CB  THR A  12      28.113  39.049  10.015  1.00 10.85           C  \nATOM     93  OG1 THR A  12      27.280  39.722  10.996  1.00 10.91           O  \nATOM     94  CG2 THR A  12      27.588  37.635   9.715  1.00  9.63           C  \nATOM     95  N   ILE A  13      30.795  37.015  10.095  1.00 10.42           N  \nATOM     96  CA  ILE A  13      31.720  36.289   9.176  1.00 11.84           C  \nATOM     97  C   ILE A  13      30.955  35.211   8.459  1.00 10.55           C  \nATOM     98  O   ILE A  13      30.025  34.618   9.040  1.00 11.92           O  \nATOM     99  CB  ILE A  13      32.995  35.883   9.934  1.00 14.86           C  \nATOM    100  CG1 ILE A  13      33.306  34.381   9.840  1.00 14.87           C  \nATOM    101  CG2 ILE A  13      33.109  36.381  11.435  1.00 17.08           C  \nATOM    102  CD1 ILE A  13      34.535  34.028  10.720  1.00 16.46           C  \nATOM    103  N   THR A  14      31.244  34.986   7.197  1.00  9.39           N  \nATOM    104  CA  THR A  14      30.505  33.884   6.512  1.00  9.63           C  \nATOM    105  C   THR A  14      31.409  32.680   6.446  1.00 11.20           C  \nATOM    106  O   THR A  14      32.619  32.812   6.125  1.00 11.63           O  \nATOM    107  CB  THR A  14      30.091  34.393   5.078  1.00 10.38           C  \nATOM    108  OG1 THR A  14      31.440  34.513   4.487  1.00 16.30           O  \nATOM    109  CG2 THR A  14      29.420  35.756   5.119  1.00 11.66           C  \nATOM    110  N   LEU A  15      30.884  31.485   6.666  1.00  8.29           N  \nATOM    111  CA  LEU A  15      31.677  30.275   6.639  1.00  9.03           C  \nATOM    112  C   LEU A  15      31.022  29.288   5.665  1.00  8.59           C  \nATOM    113  O   LEU A  15      29.809  29.395   5.545  1.00  7.79           O  \nATOM    114  CB  LEU A  15      31.562  29.686   8.045  1.00 11.08           C  \nATOM    115  CG  LEU A  15      32.631  29.444   9.060  1.00 15.79           C  \nATOM    116  CD1 LEU A  15      33.814  30.390   9.030  1.00 15.88           C  \nATOM    117  CD2 LEU A  15      31.945  29.449  10.436  1.00 15.27           C  \nATOM    118  N   GLU A  16      31.834  28.412   5.125  1.00 11.04           N  \nATOM    119  CA  GLU A  16      31.220  27.341   4.275  1.00 11.50           C  \nATOM    120  C   GLU A  16      31.440  26.079   5.080  1.00 10.13           C  \nATOM    121  O   GLU A  16      32.576  25.802   5.461  1.00  9.83           O  \nATOM    122  CB  GLU A  16      31.827  27.262   2.894  1.00 17.22           C  \nATOM    123  CG  GLU A  16      31.363  28.410   1.962  1.00 23.33           C  \nATOM    124  CD  GLU A  16      31.671  28.291   0.498  1.00 26.99           C  \nATOM    125  OE1 GLU A  16      30.869  28.621  -0.366  1.00 28.86           O  \nATOM    126  OE2 GLU A  16      32.835  27.861   0.278  1.00 28.90           O  \nATOM    127  N   VAL A  17      30.310  25.458   5.384  1.00  8.99           N  \nATOM    128  CA  VAL A  17      30.288  24.245   6.193  1.00  8.85           C  \nATOM    129  C   VAL A  17      29.279  23.227   5.641  1.00  8.04           C  \nATOM    130  O   VAL A  17      28.478  23.522   4.725  1.00  8.99           O  \nATOM    131  CB  VAL A  17      29.903  24.590   7.665  1.00  9.78           C  \nATOM    132  CG1 VAL A  17      30.862  25.496   8.389  1.00 12.05           C  \nATOM    133  CG2 VAL A  17      28.476  25.135   7.705  1.00 10.54           C  \nEND",
    "hbonds": [
      {
        "fromLabel": "MET 1 O",
        "toLabel": "VAL 17 N",
        "dist": 2.85,
        "from": [
          27.886,
          26.463,
          4.263
        ],
        "to": [
          30.31,
          25.458,
          5.384
        ],
        "resiA": 1,
        "resiB": 17
      },
      {
        "fromLabel": "VAL 17 O",
        "toLabel": "MET 1 N",
        "dist": 2.56,
        "from": [
          28.478,
          23.522,
          4.725
        ],
        "to": [
          27.34,
          24.43,
          2.614
        ],
        "resiA": 17,
        "resiB": 1
      },
      {
        "fromLabel": "ILE 3 O",
        "toLabel": "LEU 15 N",
        "dist": 3.05,
        "from": [
          27.906,
          31.711,
          7.264
        ],
        "to": [
          30.884,
          31.485,
          6.666
        ],
        "resiA": 3,
        "resiB": 15
      },
      {
        "fromLabel": "LEU 15 O",
        "toLabel": "ILE 3 N",
        "dist": 3.05,
        "from": [
          29.809,
          29.395,
          5.545
        ],
        "to": [
          26.849,
          29.656,
          6.217
        ],
        "resiA": 15,
        "resiB": 3
      },
      {
        "fromLabel": "VAL 5 O",
        "toLabel": "ILE 13 N",
        "dist": 2.72,
        "from": [
          29.522,
          36.103,
          12.32
        ],
        "to": [
          30.795,
          37.015,
          10.095
        ],
        "resiA": 5,
        "resiB": 13
      },
      {
        "fromLabel": "ILE 13 O",
        "toLabel": "VAL 5 N",
        "dist": 2.79,
        "from": [
          30.025,
          34.618,
          9.04
        ],
        "to": [
          28.26,
          33.943,
          11.096
        ],
        "resiA": 13,
        "resiB": 5
      },
      {
        "fromLabel": "LYS 11 O",
        "toLabel": "THR 7 N",
        "dist": 2.91,
        "from": [
          30.253,
          39.991,
          13.133
        ],
        "to": [
          29.426,
          38.43,
          15.446
        ],
        "resiA": 11,
        "resiB": 7
      }
    ],
    "callouts": [
      {
        "text": "Strand β1 (MET 1→THR 7)",
        "xyz": [
          26.235,
          30.058,
          7.497
        ],
        "color": "#b45309"
      },
      {
        "text": "Hairpin Turn (LEU 8–GLY 10)",
        "xyz": [
          29.607,
          41.18,
          19.467
        ],
        "color": "#0f766e"
      },
      {
        "text": "Strand β2 (LYS 11→VAL 17)",
        "xyz": [
          30.505,
          33.884,
          6.512
        ],
        "color": "#b45309"
      }
    ],
    "parts": [
      {
        "id": "all",
        "label": "Complete Anatomy",
        "summary": "Opposite pleated β-arrows + inter-strand H-bond ladder + sidechains"
      },
      {
        "id": "backbone",
        "label": "Pleated Zigzag Ribbons",
        "summary": "Shows opposite N→C strand arrows and zig-zag backbone pleat"
      },
      {
        "id": "hbonds",
        "label": "Inter-Strand H-Bonds",
        "summary": "Highlights cross-strand carbonyl–amide rungs (2.56–3.05 Å)",
        "focusResi": [
          1,
          3,
          5,
          13,
          15,
          17
        ]
      },
      {
        "id": "sidechains",
        "label": "Alternating Up/Down R-Groups",
        "summary": "Isolates hydrophobic vs polar sidechain orientation across the sheet faces"
      },
      {
        "id": "detail",
        "label": "Hairpin Turn Junction (7–11)",
        "summary": "Zooms onto residues THR 7–LYS 11 reversing strand direction 180°",
        "focusResi": [
          7,
          8,
          9,
          10,
          11
        ]
      }
    ]
  },
  "turn": {
    "id": "turn",
    "badge": "C · Coil & Turn",
    "title": "Surface Loop & Turn Transition (1UBQ A:45–59)",
    "sourceNote": "Experimental 1.8 Å crystal coordinates · Ubiquitin loop (45–55) & 3₁₀ helix (56–59)",
    "summary": "Non-regular solvent-exposed loop and tight turn redirecting the chain between beta-strand β5 and compact 3₁₀-helix H2.",
    "metrics": [
      {
        "label": "Flexibility",
        "value": "Solvent-Exposed"
      },
      {
        "label": "Role",
        "value": "Chain Reversal"
      },
      {
        "label": "Adjacent",
        "value": "β5 → Loop → 3₁₀ H2"
      }
    ],
    "accent": "#475569",
    "pdb": "HELIX    2  H2 LEU A   56  TYR A   59  5                                   4    \nSHEET    4 BET 5 GLN A  40  PHE A  45 -1                                        \nSHEET    5 BET 5 LYS A  48  LEU A  50 -1                                        \nATOM    348  N   PHE A  45      23.141  29.187  19.241  1.00  6.75           N  \nATOM    349  CA  PHE A  45      22.126  29.062  18.183  1.00  4.70           C  \nATOM    350  C   PHE A  45      20.835  28.629  18.904  1.00  6.34           C  \nATOM    351  O   PHE A  45      20.821  27.734  19.749  1.00  5.45           O  \nATOM    352  CB  PHE A  45      22.494  28.057  17.109  1.00  5.51           C  \nATOM    353  CG  PHE A  45      21.447  27.869  16.026  1.00  5.98           C  \nATOM    354  CD1 PHE A  45      21.325  28.813  15.005  1.00  6.86           C  \nATOM    355  CD2 PHE A  45      20.638  26.735  16.053  1.00  5.87           C  \nATOM    356  CE1 PHE A  45      20.369  28.648  14.001  1.00  6.68           C  \nATOM    357  CE2 PHE A  45      19.677  26.539  15.051  1.00  6.64           C  \nATOM    358  CZ  PHE A  45      19.593  27.465  14.021  1.00  6.84           C  \nATOM    359  N   ALA A  46      19.810  29.378  18.578  1.00  6.53           N  \nATOM    360  CA  ALA A  46      18.443  29.143  19.083  1.00  7.15           C  \nATOM    361  C   ALA A  46      18.453  28.941  20.591  1.00  9.00           C  \nATOM    362  O   ALA A  46      17.860  27.994  21.128  1.00 11.15           O  \nATOM    363  CB  ALA A  46      17.864  27.977  18.346  1.00  8.99           C  \nATOM    364  N   GLY A  47      19.172  29.808  21.243  1.00  9.35           N  \nATOM    365  CA  GLY A  47      19.399  29.894  22.655  1.00 11.68           C  \nATOM    366  C   GLY A  47      20.083  28.729  23.321  1.00 11.14           C  \nATOM    367  O   GLY A  47      19.991  28.584  24.561  1.00 13.93           O  \nATOM    368  N   LYS A  48      20.801  27.931  22.578  1.00 10.47           N  \nATOM    369  CA  LYS A  48      21.550  26.796  23.133  1.00  8.82           C  \nATOM    370  C   LYS A  48      23.046  27.087  22.913  1.00  7.68           C  \nATOM    371  O   LYS A  48      23.383  27.627  21.870  1.00  6.47           O  \nATOM    372  CB  LYS A  48      21.242  25.519  22.391  1.00  9.74           C  \nATOM    373  CG  LYS A  48      19.762  25.077  22.455  1.00 14.14           C  \nATOM    374  CD  LYS A  48      19.634  23.885  21.531  1.00 16.32           C  \nATOM    375  CE  LYS A  48      18.791  24.221  20.313  1.00 20.04           C  \nATOM    376  NZ  LYS A  48      17.440  24.655  20.827  1.00 23.92           N  \nATOM    377  N   GLN A  49      23.880  26.727  23.851  1.00  8.89           N  \nATOM    378  CA  GLN A  49      25.349  26.872  23.643  1.00  7.18           C  \nATOM    379  C   GLN A  49      25.743  25.586  22.922  1.00  8.23           C  \nATOM    380  O   GLN A  49      25.325  24.489  23.378  1.00  9.70           O  \nATOM    381  CB  GLN A  49      26.070  27.025  24.960  1.00 11.67           C  \nATOM    382  CG  GLN A  49      27.553  27.356  24.695  1.00 15.82           C  \nATOM    383  CD  GLN A  49      28.262  27.576  26.020  1.00 20.21           C  \nATOM    384  OE1 GLN A  49      29.189  26.840  26.335  1.00 23.23           O  \nATOM    385  NE2 GLN A  49      27.777  28.585  26.739  1.00 20.67           N  \nATOM    386  N   LEU A  50      26.465  25.689  21.833  1.00  6.51           N  \nATOM    387  CA  LEU A  50      26.826  24.521  21.012  1.00  7.41           C  \nATOM    388  C   LEU A  50      27.994  23.781  21.643  1.00  8.27           C  \nATOM    389  O   LEU A  50      28.904  24.444  22.098  1.00  8.34           O  \nATOM    390  CB  LEU A  50      27.043  24.992  19.571  1.00  7.13           C  \nATOM    391  CG  LEU A  50      25.931  25.844  18.959  1.00  7.53           C  \nATOM    392  CD1 LEU A  50      26.203  26.083  17.471  1.00  8.14           C  \nATOM    393  CD2 LEU A  50      24.577  25.190  19.079  1.00  9.11           C  \nATOM    394  N   GLU A  51      27.942  22.448  21.648  1.00  9.43           N  \nATOM    395  CA  GLU A  51      29.015  21.657  22.288  1.00 11.90           C  \nATOM    396  C   GLU A  51      29.942  21.106  21.240  1.00 11.49           C  \nATOM    397  O   GLU A  51      29.470  20.677  20.190  1.00  9.88           O  \nATOM    398  CB  GLU A  51      28.348  20.540  23.066  1.00 16.56           C  \nATOM    399  CG  GLU A  51      29.247  19.456  23.705  1.00 26.06           C  \nATOM    400  CD  GLU A  51      28.722  19.047  25.066  1.00 29.86           C  \nATOM    401  OE1 GLU A  51      29.139  18.132  25.746  1.00 32.13           O  \nATOM    402  OE2 GLU A  51      27.777  19.842  25.367  1.00 33.44           O  \nATOM    403  N   ASP A  52      31.233  21.090  21.459  1.00 12.71           N  \nATOM    404  CA  ASP A  52      32.262  20.670  20.514  1.00 16.56           C  \nATOM    405  C   ASP A  52      32.128  19.364  19.750  1.00 15.83           C  \nATOM    406  O   ASP A  52      32.546  19.317  18.558  1.00 17.21           O  \nATOM    407  CB  ASP A  52      33.638  20.716  21.242  1.00 21.05           C  \nATOM    408  CG  ASP A  52      34.174  22.129  21.354  1.00 25.12           C  \nATOM    409  OD1 ASP A  52      35.252  22.322  21.958  1.00 28.37           O  \nATOM    410  OD2 ASP A  52      33.544  23.086  20.883  1.00 25.82           O  \nATOM    411  N   GLY A  53      31.697  18.311  20.406  1.00 15.00           N  \nATOM    412  CA  GLY A  53      31.568  16.962  19.825  1.00 11.77           C  \nATOM    413  C   GLY A  53      30.320  16.698  19.051  1.00 11.10           C  \nATOM    414  O   GLY A  53      30.198  15.657  18.366  1.00 11.25           O  \nATOM    415  N   ARG A  54      29.340  17.594  19.076  1.00  8.53           N  \nATOM    416  CA  ARG A  54      28.108  17.439  18.276  1.00  9.05           C  \nATOM    417  C   ARG A  54      28.375  17.999  16.887  1.00  8.96           C  \nATOM    418  O   ARG A  54      29.326  18.786  16.690  1.00 11.60           O  \nATOM    419  CB  ARG A  54      26.926  18.191  18.892  1.00  7.97           C  \nATOM    420  CG  ARG A  54      26.621  17.799  20.352  1.00  9.62           C  \nATOM    421  CD  ARG A  54      26.010  16.370  20.280  1.00 12.20           C  \nATOM    422  NE  ARG A  54      26.975  15.521  20.942  1.00 18.23           N  \nATOM    423  CZ  ARG A  54      27.603  14.423  20.655  1.00 22.08           C  \nATOM    424  NH1 ARG A  54      27.479  13.733  19.537  1.00 23.38           N  \nATOM    425  NH2 ARG A  54      28.519  13.967  21.550  1.00 25.50           N  \nATOM    426  N   THR A  55      27.510  17.689  15.954  1.00  9.05           N  \nATOM    427  CA  THR A  55      27.574  18.192  14.563  1.00  9.03           C  \nATOM    428  C   THR A  55      26.482  19.280  14.432  1.00  8.15           C  \nATOM    429  O   THR A  55      25.609  19.388  15.287  1.00  5.91           O  \nATOM    430  CB  THR A  55      27.299  17.055  13.533  1.00 11.15           C  \nATOM    431  OG1 THR A  55      25.925  16.611  13.913  1.00 11.95           O  \nATOM    432  CG2 THR A  55      28.236  15.864  13.558  1.00 11.71           C  \nATOM    433  N   LEU A  56      26.585  20.063  13.378  1.00  6.91           N  \nATOM    434  CA  LEU A  56      25.594  21.109  13.072  1.00  8.29           C  \nATOM    435  C   LEU A  56      24.241  20.436  12.857  1.00  8.05           C  \nATOM    436  O   LEU A  56      23.264  20.951  13.329  1.00 10.17           O  \nATOM    437  CB  LEU A  56      26.084  21.888  11.833  1.00  6.60           C  \nATOM    438  CG  LEU A  56      27.426  22.616  11.902  1.00  7.73           C  \nATOM    439  CD1 LEU A  56      27.718  23.341  10.578  1.00  9.85           C  \nATOM    440  CD2 LEU A  56      27.380  23.721  12.955  1.00  8.64           C  \nATOM    441  N   SER A  57      24.240  19.233  12.246  1.00  8.92           N  \nATOM    442  CA  SER A  57      22.924  18.583  12.025  1.00  9.00           C  \nATOM    443  C   SER A  57      22.229  18.244  13.325  1.00  9.44           C  \nATOM    444  O   SER A  57      20.963  18.253  13.395  1.00 10.91           O  \nATOM    445  CB  SER A  57      23.059  17.326  11.154  1.00 10.32           C  \nATOM    446  OG  SER A  57      23.914  16.395  11.755  1.00 13.59           O  \nATOM    447  N   ASP A  58      22.997  17.978  14.366  1.00  9.11           N  \nATOM    448  CA  ASP A  58      22.418  17.638  15.693  1.00  7.91           C  \nATOM    449  C   ASP A  58      21.460  18.737  16.163  1.00  9.12           C  \nATOM    450  O   ASP A  58      20.497  18.506  16.900  1.00  8.61           O  \nATOM    451  CB  ASP A  58      23.461  17.331  16.741  1.00  8.41           C  \nATOM    452  CG  ASP A  58      24.184  16.016  16.619  1.00 11.50           C  \nATOM    453  OD1 ASP A  58      25.303  15.894  17.152  1.00 10.05           O  \nATOM    454  OD2 ASP A  58      23.572  15.107  15.975  1.00 11.70           O  \nATOM    455  N   TYR A  59      21.846  19.954  15.905  1.00  7.97           N  \nATOM    456  CA  TYR A  59      21.079  21.149  16.251  1.00  8.45           C  \nATOM    457  C   TYR A  59      20.142  21.590  15.149  1.00 10.98           C  \nATOM    458  O   TYR A  59      19.499  22.645  15.321  1.00 12.95           O  \nATOM    459  CB  TYR A  59      22.085  22.254  16.581  1.00  7.94           C  \nATOM    460  CG  TYR A  59      22.945  21.951  17.785  1.00  6.91           C  \nATOM    461  CD1 TYR A  59      24.272  21.544  17.644  1.00  4.59           C  \nATOM    462  CD2 TYR A  59      22.437  22.157  19.065  1.00  6.98           C  \nATOM    463  CE1 TYR A  59      25.052  21.285  18.776  1.00  5.39           C  \nATOM    464  CE2 TYR A  59      23.204  21.907  20.192  1.00  6.52           C  \nATOM    465  CZ  TYR A  59      24.517  21.470  20.030  1.00  6.76           C  \nATOM    466  OH  TYR A  59      25.248  21.302  21.191  1.00  7.63           O  \nEND",
    "hbonds": [
      {
        "fromLabel": "THR 55 O",
        "toLabel": "ASP 58 N",
        "dist": 3.11,
        "from": [
          25.609,
          19.388,
          15.287
        ],
        "to": [
          22.997,
          17.978,
          14.366
        ],
        "resiA": 55,
        "resiB": 58
      },
      {
        "fromLabel": "LEU 56 O",
        "toLabel": "TYR 59 N",
        "dist": 3.1,
        "from": [
          23.264,
          20.951,
          13.329
        ],
        "to": [
          21.846,
          19.954,
          15.905
        ],
        "resiA": 56,
        "resiB": 59
      },
      {
        "fromLabel": "LYS 48 O",
        "toLabel": "PHE 45 N",
        "dist": 3.07,
        "from": [
          23.383,
          27.627,
          21.87
        ],
        "to": [
          23.141,
          29.187,
          19.241
        ],
        "resiA": 48,
        "resiB": 45
      }
    ],
    "callouts": [
      {
        "text": "Strand β5 (LYS 48)",
        "xyz": [
          21.55,
          26.796,
          23.133
        ],
        "color": "#b45309"
      },
      {
        "text": "Surface Loop (ASP 52)",
        "xyz": [
          32.262,
          20.67,
          20.514
        ],
        "color": "#475569"
      },
      {
        "text": "3₁₀ Helix H2 (LEU 56–TYR 59)",
        "xyz": [
          22.924,
          18.583,
          12.025
        ],
        "color": "#c8374b"
      }
    ],
    "parts": [
      {
        "id": "all",
        "label": "Complete Anatomy",
        "summary": "Full loop fold bridging β-strand 48–50 into loop 51–55 and H2 56–59"
      },
      {
        "id": "backbone",
        "label": "Turn Backbone Trace",
        "summary": "Clarifies the irregular dihedral path connecting regular elements"
      },
      {
        "id": "hbonds",
        "label": "Local Turn Contacts",
        "summary": "Highlights sparse intra-loop & 3₁₀ turn hydrogen bonds",
        "focusResi": [
          55,
          56,
          58,
          59
        ]
      },
      {
        "id": "sidechains",
        "label": "Exposed Sidechains",
        "summary": "Shows hydrophilic polar sidechains reaching outward into water"
      },
      {
        "id": "detail",
        "label": "Turn Loop Core (50–55)",
        "summary": "Zooms onto residues LEU 50–THR 55 making the tight solvent turn",
        "focusResi": [
          50,
          51,
          52,
          53,
          54,
          55
        ]
      }
    ]
  }
};
