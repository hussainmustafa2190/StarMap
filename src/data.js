/* Learning Star Map: topics, video links, prerequisites and the suggested route. */
export const SKY = [
  {id:'math', name:'Math', note:'The math each model needs, learned right before you need it.', stars:['Vectors and dot products','Matrices as transformations','Eigenvalues and eigenvectors','SVD','Derivatives and the chain rule','Gradients and Jacobians','Probability and Bayes','Distributions and likelihood','Gradient descent','Convolution and Fourier','Differential equations: decay and diffusion','PDE basics: sediment and water flow']},
  {id:'physics', name:'Physics', note:'How water, heat and light move: the physics under every marsh and every satellite image.', stars:["Forces and Newton's laws",'Energy and conservation','Fluids: pressure, flow and Bernoulli','Navier–Stokes, the big picture','Heat and thermodynamics','Diffusion and advection','Waves and tides','Light and the electromagnetic spectrum','Blackbody radiation and thermal sensing',"Earth's energy balance",'Sediment transport']},
  {id:'models', name:'Models by hand', note:'Derive it on paper, code it in NumPy, check it against PyTorch, try it on marsh imagery, push it to GitHub.', stars:['Linear regression','Logistic regression','k-nearest neighbours','Naive Bayes','PCA','Decision tree','Random forest','Gradient boosting','SVM','k-means','Gaussian mixture (EM)','MLP with backprop','SGD, momentum, Adam','CNN layer by hand','ResNet','U-Net','RNN and LSTM','Transformer','Vision Transformer','Autoencoder and VAE','GAN','Diffusion model','Graph neural network','Physics-informed network']},
  {id:'sciml', name:"Physics-informed AI", note:"AI that respects the physics. This is the heart of AI in geoscience.", stars:["Physics + ML, the big picture","Finite differences: solving PDEs by computer","Hybrid models: physics plus an ML correction","Neural ODEs","Equation discovery (SINDy)","Neural operators: FNO","DeepONet","Build one: FNO on a simple PDE","AI weather models (GraphCast, GenCast)","Earth foundation models (Prithvi)"]},
  {id:'genesis', name:"Genesis project", note:"Dr. Wang's DOE Genesis Mission project: water, chemistry and microbes under the marsh, and AI that speeds up the models.", stars:["Read the Genesis project and Dr. Wang's papers","Groundwater flow and Darcy's law","Reactive transport: advection, dispersion, reaction","Redox in marsh soils and sediments","Microbes that drive the chemistry","Reading microbes from DNA (16S, metagenomics)","Bioinformatics in Python","Subsurface simulators (e.g. PFLOTRAN)","AI emulators of slow simulations","Build one: an emulator for a 1D transport model","Supercomputers and Slurm"]},
  {id:'robots', name:"Physical AI", note:"AI that senses and acts: robots, drones, self-driving.", stars:["How robots move: configuration space","Kinematics: forward and inverse","Robot dynamics","Feedback control and PID","Optimal control (LQR)","Sensor fusion and the Kalman filter","SLAM: mapping while moving","Reinforcement learning basics","Deep RL: from Q-learning to PPO","Simulating robots in MuJoCo","Sim-to-real","Robot foundation models (VLAs)","Drones for field mapping"]},
  {id:'imagery', name:'Imagery', note:'One small project per sensor, all on free data.', stars:['Aerial RGB and NIR (NAIP)','Multispectral satellite (Sentinel-2, Landsat)','Lidar and elevation models','Radar (Sentinel-1 SAR)','Hyperspectral (NASA EMIT)','Thermal (Landsat)','Combine two sensors']},
  {id:'chem', name:'Chemistry', note:'Wetland chemistry runs on redox and carbon.', stars:['Atoms, bonds, reactions','Equilibrium','Acids, bases and pH','Redox','Carbonate chemistry: CO₂ in water','Isotopes and dating']},
  {id:'bio', name:'Biology', note:'What lives in a marsh, and how it builds the marsh.', stars:['Photosynthesis','Marsh grasses','Microbes and decomposition','Methane and sulfate reduction','Marsh zonation and food webs','How marshes build up']},
  {id:'research', name:'Research', note:'MarshNet out the door, and the next idea taking shape.', stars:["Read Dr. Wang's papers",'MarshNet: rerun baselines with seeds','MarshNet: claims match the ablation','MarshNet: limitations written','MarshNet: submitted and on arXiv','MarshNet: code released','Paper #2: idea chosen']}
];
const v = id => 'https://www.youtube.com/watch?v=' + id, p = id => 'https://www.youtube.com/playlist?list=' + id;
const PAPER = ['How to write a great research paper', v('WP-FkUaOcOM')];
const GEN = ['MIT 6.S191: Deep generative modeling', v('SdTZAMDKrNY')];
const CCAI = ['Climate Change AI: Tackling climate change with ML', v('iYVXVA1viPc')];
const REDOX = ['Overview of wetland soil redox', v('bV0zpP7Ko-g')];
export const LINKS = {
  'Vectors and dot products': [['3Blue1Brown: Vectors', v('fNk_zzaMoSs')], ['3Blue1Brown: Dot products and duality', v('LyGKycYT2v0')], ['Playlist: Essence of linear algebra', p('PLZHQObOWTQDPD3MizzM2xVFitgF8hE_ab')]],
  'Matrices as transformations': [['3Blue1Brown: Linear transformations and matrices', v('kYB8IZa5AuE')], ['Playlist: MIT 18.06 Linear Algebra, Gilbert Strang', p('PLE7DDD91010BC51F8')]],
  'Eigenvalues and eigenvectors': [['3Blue1Brown: Eigenvectors and eigenvalues', v('PFDu9oVAE-g')]],
  'SVD': [['Steve Brunton: SVD overview', v('gXbThCXjZFM')], ['Playlist: Steve Brunton, SVD series', p('PLMrJAkhIeNNSVjnsviglFoY2nXildDCcv')]],
  'Derivatives and the chain rule': [['3Blue1Brown: Visualizing the chain rule', v('YG15m2VwSjA')], ['Playlist: Essence of calculus', p('PLZHQObOWTQDMsr9K-rj53DwVRMYO3t5Yr')]],
  'Gradients and Jacobians': [['Khan Academy: The gradient', v('U7HQ_G_N6vo')], ['Khan Academy: The Jacobian matrix', v('bohL918kXQk')]],
  'Probability and Bayes': [['Harvard Stat 110: Conditional probability', v('P7NE4WF8j-Q')], ["StatQuest: Bayes' theorem", v('9wCnvr7Xw4E')], ['Playlist: Harvard Stat 110, full course', p('PL2SOU6wwxB0uwwH80KTQ6ht66KWxbzTIo')]],
  'Distributions and likelihood': [['StatQuest: Probability is not likelihood', v('pYxNSUDSFH4')], ['StatQuest: Maximum likelihood', v('XepXtl9YKwc')]],
  'Gradient descent': [['3Blue1Brown: Gradient descent, how neural networks learn', v('IHZwWFHWa-w')]],
  'Convolution and Fourier': [['3Blue1Brown: But what is a convolution?', v('KuXjwB4LzSA')], ['3Blue1Brown: But what is the Fourier transform?', v('spUNpyF58BY')]],
  'Differential equations: decay and diffusion': [["3Blue1Brown: Differential equations, a tourist's guide", v('p_di4Zn4wz4')], ['3Blue1Brown: Solving the heat equation', v('ToIXSwZ1pJU')]],
  'PDE basics: sediment and water flow': [['3Blue1Brown: But what is a partial differential equation?', v('ly4S0oi3Yz8')], ['3Blue1Brown: Fourier series, from heat flow to circles', v('r6sGWTCMz2k')]],
  "Forces and Newton's laws": [["Newton's laws of motion, a quick overview", v('kWMd_OIu7H4')], ['Playlist: Crash Course Physics', p('PL8dPuuaLjXtN0ge7yDk_UA0ldZJdhwkoV')]],
  'Energy and conservation': [['Crash Course Physics #9: Work, energy and power', v('w4QFJb9a8vo')]],
  'Fluids: pressure, flow and Bernoulli': [['Crash Course Physics #15: Fluids in motion', v('fJefjG3xhW0')], ['Bernoulli: how speed and pressure trade off', v('zPqoRMuoVPM')]],
  'Navier–Stokes, the big picture': [['Steve Brunton: Why Navier-Stokes pushes math and physics to the edge', v('PsWR1rQEWYo')], ['Steve Brunton: Introduction to fluid mechanics', v('DQ7rAG_gBEA')]],
  'Heat and thermodynamics': [['Crash Course Engineering #9: The first and zeroth laws of thermodynamics', v('fSEFfWf2au0')], ['Crash Course Engineering #14: Heat transfer', v('YK7G6l_K6sA')]],
  'Diffusion and advection': [['The advection-diffusion equation, derived (Imperial College)', v('MsTglR6Kqpg')], ['3Blue1Brown: Solving the heat equation', v('ToIXSwZ1pJU')]],
  'Waves and tides': [['MIT 8.03: Traveling waves', v('SnNmbVH5DAM')], ['How the tides really work (Waterlust)', v('bPhhYhN0FAc')], ['Tides explained: spring and neap tides', v('M3hAhNsyf7k')]],
  'Light and the electromagnetic spectrum': [['Crash Course Physics #39: Light is waves', v('IRBfpBPELmE')], ['Mapping the invisible: intro to spectral remote sensing', v('3iaFzafWJQE')]],
  'Blackbody radiation and thermal sensing': [['What is blackbody radiation? Explained simply', v('BBwULYIOkfk')], ["Blackbody radiation and Wien's law", v('yCNcbkLFTFs')]],
  "Earth's energy balance": [["NASA: Earth's energy budget model", v('aH98YVwvrl0')], ["Lecture: Solar radiation and Earth's energy balance", v('bk6mCWfVtbw')]],
  'Sediment transport': [['Sediment transport: bedload, suspension and the Shields criterion', v('kKXd0dv6ae4')], ['Playlist: Sediment transport basics', p('PLF02560C499E2A9D4')], ['MIT: Fluid motions and sediment transport, lecture 1', v('XHeoQ0F6hYc')]],
  "Physics + ML, the big picture": [["Steve Brunton: Physics-informed ML, a high-level overview", v('JoFW2uSd3Uo')], ["Steve Brunton: ML for scientific discovery (fluids)", v('vAilgoY1rPk')], ["Playlist: Physics-informed machine learning", p('PLMrJAkhIeNNQ0BaKuBKY43k4xMo6NSbBa')]],
  "Finite differences: solving PDEs by computer": [["The finite difference method (1D)", v('to82dv2SX28')], ["Numerically solving partial differential equations", v('ZSNl5crAvsw')]],
  "Hybrid models: physics plus an ML correction": [["Steve Brunton: Discrepancy modeling with physics-informed ML", v('7n7xaviepKM')]],
  "Neural ODEs": [["Steve Brunton: Neural ODEs", v('nJphsM4obOk')], ["Patrick Kidger: Scientific modelling with neural ODEs", v('7QBLRzkMi4c')]],
  "Equation discovery (SINDy)": [["SINDy: discovering equations from data", v('gSCa78TIldg')], ["PySINDy: the Python library", v('DvbbXX8Bd90')]],
  "Neural operators: FNO": [["Neural operators: FNO and DeepONet, an overview", v('COEItKEZ-is')], ["ETH Zurich: Fourier neural operators (lecture)", v('K-ZAKqzptTE')], ["Zongyi Li: Solving PDEs from data", v('0Ve9xwNJO2o')]],
  "DeepONet": [["Steve Brunton: Deep operator networks (DeepONet)", v('CDCyOHXDRcI')], ["Lu Lu: Learning operators with deep networks", v('HMj_wQotOmc')]],
  "Build one: FNO on a simple PDE": [["Fourier neural operators in JAX, coded from scratch", v('74uwQsBTIVo')]],
  "AI weather models (GraphCast, GenCast)": [["GraphCast: skillful medium-range weather forecasting (DeepMind talk)", v('lZlm1YSdQ9E')], ["GenCast explained: diffusion models for weather", v('9AA_QUjngPI')]],
  "Earth foundation models (Prithvi)": [["Prithvi: the NASA and IBM geospatial foundation model", v('3vnyvRfx2-o')], ["Tutorial: crop classification with Prithvi on Sentinel-2", v('NJEqREC9y9Q')]],
  "How robots move: configuration space": [["Modern Robotics, Course 1: Foundations of robot motion", v('zrDh66RQb-w')], ["Playlist: Modern Robotics, all videos", p('PLggLP4f-rq02vX0OQQ5vrCxbJrzamYDfx')]],
  "Kinematics: forward and inverse": [["Modern Robotics, Course 2: Robot kinematics", v('-7o-OsEBHHY')], ["Forward kinematics, worked example", v('cKHsil0V6Qk')]],
  "Robot dynamics": [["Modern Robotics, Course 3: Robot dynamics", v('6OBh7vFRCvA')]],
  "Feedback control and PID": [["Brian Douglas: What is PID control?", v('aF_PLYw11K4')]],
  "Optimal control (LQR)": [["Steve Brunton: Control Bootcamp overview", v('Pi7l8mMjYVE')], ["Playlist: Control Bootcamp", p('PLMrJAkhIeNNR20Mz-VpzgfQs5zrYi085m')]],
  "Sensor fusion and the Kalman filter": [["Kalman filter for beginners, part 1", v('HCd-leV8OkU')], ["Steve Brunton: Kalman filter example", v('Lgq4R-F8SX8')]],
  "SLAM: mapping while moving": [["Cyrill Stachniss: SLAM in 5 minutes", v('BuRCJ2fegcc')], ["Cyrill Stachniss: Introduction to SLAM", v('0I30M6yTklo')], ["Playlist: SLAM course", p('PLgnQpQtFTOGQrZ4O5QzbIHgl3b1JHimN_')]],
  "Reinforcement learning basics": [["David Silver: Introduction to reinforcement learning", v('2pWv7GOvuf0')], ["Playlist: DeepMind x UCL RL course", p('PLqYmG7hTraZDM-OYHWgPebj2MfCFzFObQ')]],
  "Deep RL: from Q-learning to PPO": [["Pieter Abbeel: MDPs and exact methods (L1)", v('2GwBez0D20A')], ["Pieter Abbeel: TRPO and PPO (L4)", v('KjWF8VIMGiY')]],
  "Simulating robots in MuJoCo": [["MuJoCo workshop: simulate a robot arm", v('h3W5pSzrWO8')], ["MuJoCo: simulate an arm, then train a policy", v('g-N2cIdNpFo')]],
  "Sim-to-real": [["Jie Tan (DeepMind): Robot locomotion from simulation to the real world", v('gM_EjJTq2F8')], ["NVIDIA: Sim-to-real with Isaac Sim and Isaac Lab", v('XL3xwVEAWJU')]],
  "Robot foundation models (VLAs)": [["What is a vision-language-action model?", v('vi2tVuXbb6s')], ["RT-2, the first VLA, explained", v('u-fx3W_lDb0')]],
  "Drones for field mapping": [["Drone mapping, start to finish", v('A6T2MQX54zc')], ["WebODM: free drone photogrammetry", v('vEcye3itjLk')]],
  "Read the Genesis project and Dr. Wang's papers": [["UMaine news: the Genesis Mission project", "https://umaine.edu/news/?p=117353"], ["EurekAlert: project announcement", "https://www.eurekalert.org/news-releases/1137352"]],
  "Groundwater flow and Darcy's law": [["Hydrogeology 101: introduction to groundwater flow", v('O7K00PQaQIw')], ["Physical hydrology: Darcy's law", v('Pmhg2fw722U')]],
  "Reactive transport: advection, dispersion, reaction": [["Penn State PNG 550: the advection-dispersion equation (Li Li)", v('Fk7gY2qVnEA')], ["MIT 1.72: solute transport, advection with dispersion", v('00btLB6u6DY')], ["Adding sorption and degradation to transport", v('CVc22IHLGrs')]],
  "Redox in marsh soils and sediments": [["Overview of wetland soil redox", v('bV0zpP7Ko-g')], ["Redox towers: predicting where electrons go", v('rccQux8JoKY')]],
  "Microbes that drive the chemistry": [["Sulfate reducers and how microbes control methane", v('jTpbhYkk0xY')], ["Dipti Nayak (UC Berkeley): the methanogens", v('Mwpokey7fSc')]],
  "Reading microbes from DNA (16S, metagenomics)": [["What is 16S rRNA sequencing?", v('U75SSJRzu3g')], ["16S vs metagenomics (Jack Gilbert)", v('P5wmf6LzZLY')]],
  "Bioinformatics in Python": [["Bioinformatics with Biopython: full course", v('ocA2IMe7dpA')], ["Playlist: Biopython for beginners", p('PLDo-UhNUEeZ3x6dOxJVMBuiwa2bpyT6ji')]],
  "Subsurface simulators (e.g. PFLOTRAN)": [["Building reactive transport models in PFLOTRAN (Glenn Hammond, PNNL)", v('68Dcm9JPZ1Y')], ["Reactive transport modeling tutorial #1 (PNNL)", v('bBPEADkZo6U')]],
  "AI emulators of slow simulations": [["Surrogate models: fast ML stand-ins for slow simulations", v('tYTbKWY3Wi8')], ["Surrogate-based simulation with Gaussian processes", v('X0jpVwxIqOk')]],
  "Build one: an emulator for a 1D transport model": [["A 1D column advection-dispersion model to generate training data", v('su0ZQnowpVE')], ["Fourier neural operators in JAX, coded from scratch", v('74uwQsBTIVo')]],
  "Supercomputers and Slurm": [["Introduction to HPC: interactive and batch jobs", v('CaPJprP6YwA')], ["Slurm job scheduler basics", v('Juo_mb3otJ0')]],
  'Linear regression': [['StatQuest: Linear regression', v('7ArmBVF2dCs')], ['Playlist: Stanford CS229, Andrew Ng', p('PLoROMvodv4rMiGQp3WXShtMGgzqpfVfbU')]],
  'Logistic regression': [['StatQuest: Logistic regression', v('yIYKR4sgzI8')]],
  'k-nearest neighbours': [['StatQuest: K-nearest neighbors', v('HVXime0nQeI')]],
  'Naive Bayes': [['StatQuest: Naive Bayes', v('O2L2Uv9pdDA')]],
  'PCA': [['StatQuest: PCA step by step', v('FgakZw6K1QQ')]],
  'Decision tree': [['StatQuest: Decision and classification trees', v('_L39rN6gz7Y')]],
  'Random forest': [['StatQuest: Random forests', v('J4Wdy0Wc_xQ')]],
  'Gradient boosting': [['StatQuest: Gradient boost, part 1', v('3CC4N4z3GJc')]],
  'SVM': [['StatQuest: Support vector machines', v('efR1C6CvhmE')]],
  'k-means': [['StatQuest: K-means clustering', v('4b5d3muPQmA')]],
  'Gaussian mixture (EM)': [['Alexander Ihler: Gaussian mixture models and EM', v('qMTuMa86NzU')]],
  'MLP with backprop': [['Karpathy: Building micrograd, backprop by hand', v('VMj-3S1tku0')], ['3Blue1Brown: Backpropagation calculus', v('tIeHLnjs5U8')], ['Playlist: 3Blue1Brown, neural networks', p('PLZHQObOWTQDNU6R1_67000Dx_ZCJB-3pi')]],
  'SGD, momentum, Adam': [['Optimization for deep learning: momentum, RMSprop, Adam', v('NE88eqLngkg')], ["Andrew Ng's courses on the DeepLearning.AI channel", 'https://www.youtube.com/@Deeplearningai/playlists']],
  'CNN layer by hand': [['MIT 6.S191: Convolutional neural networks', v('oGpzWAlP5p0')], ['Playlist: Stanford CS231n, 2017', p('PL3FW7Lu3i5JvHM8ljYj-zLfQRF3EO8sYv')]],
  'ResNet': [['The ResNet paper explained', v('GWt6Fu05voI')]],
  'U-Net': [['U-Net paper walkthrough', v('oLvmLJkmXuc')]],
  'RNN and LSTM': [['StatQuest: Recurrent neural networks', v('AsNTP8Kwu80')], ['StatQuest: LSTM', v('YCzL96nL7j0')]],
  'Transformer': [['3Blue1Brown: Transformers, the tech behind LLMs', v('wjZofJX0v4M')], ['MIT 6.S191: RNNs, transformers and attention', v('GvezxUdLrEk')], ['Playlist: Karpathy, Zero to Hero (builds GPT)', p('PLAqhIrjkxbuWI23v9cThsA9GvCAUhRvKZ')]],
  'Vision Transformer': [['The Vision Transformer paper explained', v('TrdevFK_am4')]],
  'Autoencoder and VAE': [GEN],
  'GAN': [GEN],
  'Diffusion model': [['Diffusion models, the math explained', v('HoKDTa5jHvg')]],
  'Graph neural network': [['Stanford CS224W: Graph neural networks', v('ZfK4FDk9uy8')], ['Playlist: Stanford CS224W', p('PLoROMvodv4rPLKxIpqhjhPgdQy7imNkDn')]],
  'Physics-informed network': [['Steve Brunton: Physics-informed neural networks', v('-zrY7P2dVC4')], ['Playlist: Physics-informed machine learning', p('PLMrJAkhIeNNQ0BaKuBKY43k4xMo6NSbBa')]],
  'Aerial RGB and NIR (NAIP)': [['NAIP imagery and NDVI in Earth Engine', v('yAKO5fDHqms')], ['Google Earth Engine 101 for beginners', v('oAElakLgCdA')]],
  'Multispectral satellite (Sentinel-2, Landsat)': [['NASA ARSET: Remote sensing imagery and tools', v('rVWfZH2eQY0')], ['Playlist: Fundamentals of remote sensing', p('PLiuUQ9asub3T__VvcJht16B0mQJyuFwer')]],
  'Lidar and elevation models': [['Lidar remote sensing, part 1: principles', v('T5hFrS57LGo')], ['Introduction to digital elevation models', v('L1-Quv-19aU')]],
  'Radar (Sentinel-1 SAR)': [['NASA ARSET: Basics of SAR, session 1', v('Xemo2ZpduHA')], ['NASA ARSET: Introduction to SAR and its applications', v('AUIUpFHgVx0')]],
  'Hyperspectral (NASA EMIT)': [['NASA ARSET: EMIT data products and visualization', v('lB_Eq8amD84')], ['NASA ARSET: Mapping plants with hyperspectral data', v('EGxUoCKbrFs')]],
  'Thermal (Landsat)': [['NASA ARSET: Land surface temperature mapping', v('KYV2j3kwj2A')], ['NASA ARSET: The ECOSTRESS thermal sensor', v('pw4XRDK-gTw')]],
  'Combine two sensors': [['NASA ARSET: Machine learning for Earth observation', v('-98Ucgq0JeM')], CCAI],
  'Atoms, bonds, reactions': [['Crash Course Chemistry #1: The nucleus', v('FSyAehMdpyI')], ['Playlist: Crash Course Chemistry', p('PL8dPuuaLjXtPHzzYuWy6fYEaX9mQQ8oGr')]],
  'Equilibrium': [['Crash Course Chemistry: Equilibrium', v('g5wNg_dKsYY')]],
  'Acids, bases and pH': [['Crash Course Chemistry: Acid-base reactions', v('ANi709MYnWg')]],
  'Redox': [['Crash Course Chemistry: Redox reactions', v('lQ6FBA1HM3s')], REDOX],
  'Carbonate chemistry: CO₂ in water': [['The chemistry of ocean acidification', v('Uvt13h6508o')], ['Crash Course Chemistry: The global carbon cycle', v('aLuSi_6Ol8M')]],
  'Isotopes and dating': [['Khan Academy: Half-life and carbon dating', v('6YzJIAUoSm8')]],
  'Photosynthesis': [['Crash Course Biology: Photosynthesis', v('sQK3Yr4Sc_k')]],
  'Marsh grasses': [['Spartina and the coastal salt marsh', v('sSbGrLABJjY')], ['What is a salt marsh?', v('3HXyTMnj7ac')]],
  'Microbes and decomposition': [['Crash Course Biology: Fungi and decomposition', v('m4DUZhnNo4s')], ['Crash Course Ecology: The hydrologic and carbon cycles', v('2D7hZpIYlCA')]],
  'Methane and sulfate reduction': [REDOX, ['Methane emissions from wetlands', v('HV83Lh31Gmg')], ['Blue carbon in salt marshes, a talk by Jason Keller', v('anRlsK0AIjg')]],
  'Marsh zonation and food webs': [['Crash Course Ecology: Ecosystem ecology', v('v6ubvEJ3KGM')], ['Trophic cascades in salt marsh ecosystems', v('b9xVEeYAs3w')], ['Playlist: Crash Course Ecology', p('PL8dPuuaLjXtNdTKZkV_GiIYXpV9w4WxbX')]],
  'How marshes build up': [['Bowdoin: Can a Maine marsh survive rising seas?', v('fDxUSYHw6T8')], ['Marsh migration primer', v('f7FUa38Y_Hc')]],
  "Read Dr. Wang's papers": [["Dr. Wang's lab site (BGEM²)", 'https://jwang-g.github.io/']],
  'MarshNet: claims match the ablation': [PAPER],
  'MarshNet: limitations written': [PAPER],
  'MarshNet: submitted and on arXiv': [PAPER],
  'Paper #2: idea chosen': [CCAI, ['Steve Brunton: Physics-informed ML, the big picture', v('JoFW2uSd3Uo')]]
};

/* What each star builds on. Soft links: nothing is locked, they only order the suggestions. */
export const PRE = {
  'math-1': ['math-0'], 'math-2': ['math-1'], 'math-3': ['math-2'], 'math-5': ['math-0', 'math-4'], 'math-7': ['math-6'], 'math-8': ['math-5'], 'math-9': ['math-0'], 'math-10': ['math-4'], 'math-11': ['math-10', 'math-5'],
  'physics-1': ['physics-0'], 'physics-2': ['physics-1'], 'physics-3': ['physics-2', 'math-11'], 'physics-4': ['physics-1'], 'physics-5': ['physics-4', 'math-10'], 'physics-6': ['physics-0'], 'physics-8': ['physics-7', 'physics-4'], 'physics-9': ['physics-8'], 'physics-10': ['physics-2'],
  'models-0': ['math-0'], 'models-1': ['models-0', 'math-6'], 'models-3': ['math-6'], 'models-4': ['math-2'], 'models-6': ['models-5'], 'models-7': ['models-6', 'math-8'], 'models-8': ['models-1'], 'models-9': ['math-0'], 'models-10': ['models-9', 'math-7'], 'models-11': ['models-1', 'math-5'], 'models-12': ['models-11', 'math-8'], 'models-13': ['models-11', 'math-9'], 'models-14': ['models-13'], 'models-15': ['models-13'], 'models-16': ['models-11'], 'models-17': ['models-11'], 'models-18': ['models-17', 'models-13'], 'models-19': ['models-11', 'math-7'], 'models-20': ['models-11'], 'models-21': ['models-19', 'models-15'], 'models-22': ['models-11'], 'models-23': ['models-11', 'math-11'],
  'sciml-1': ['math-11'], 'sciml-2': ['sciml-0', 'models-11'], 'sciml-3': ['math-10', 'models-11'], 'sciml-4': ['math-10', 'models-0'], 'sciml-5': ['models-23', 'math-9'], 'sciml-6': ['models-23'], 'sciml-7': ['sciml-5', 'sciml-1'], 'sciml-8': ['models-22', 'sciml-5'], 'sciml-9': ['models-18', 'imagery-1'],
  'robots-0': ['math-1'], 'robots-1': ['robots-0'], 'robots-2': ['robots-1', 'physics-1'], 'robots-3': ['math-10'], 'robots-4': ['robots-3', 'math-2'], 'robots-5': ['math-7', 'math-1'], 'robots-6': ['robots-5'], 'robots-7': ['math-6'], 'robots-8': ['robots-7', 'models-11'], 'robots-9': ['robots-2'], 'robots-10': ['robots-8', 'robots-9'], 'robots-11': ['robots-8', 'models-18'], 'robots-12': ['imagery-0'],
  'imagery-1': ['imagery-0', 'physics-7'], 'imagery-2': ['imagery-0'], 'imagery-3': ['imagery-1'], 'imagery-4': ['imagery-1'], 'imagery-5': ['imagery-1', 'physics-8'], 'imagery-6': ['imagery-1', 'imagery-2'],
  'chem-1': ['chem-0'], 'chem-2': ['chem-1'], 'chem-3': ['chem-0'], 'chem-4': ['chem-2'], 'chem-5': ['chem-0'],
  'bio-1': ['bio-0'], 'bio-3': ['bio-2', 'chem-3'], 'bio-4': ['bio-1'], 'bio-5': ['bio-1', 'physics-10'],
  'research-2': ['research-1'], 'research-3': ['research-2'], 'research-4': ['research-3'], 'research-5': ['research-1'], 'research-6': ['research-0'],
  'genesis-1': ['physics-2'], 'genesis-2': ['genesis-1', 'physics-5'], 'genesis-3': ['chem-3'], 'genesis-4': ['genesis-3', 'bio-2'], 'genesis-5': ['bio-2'], 'genesis-6': ['genesis-5'], 'genesis-7': ['genesis-2'], 'genesis-8': ['models-11'], 'genesis-9': ['genesis-8', 'genesis-2']
};
/* The suggested route, in the order each stage is best taken. Stars not listed are side quests. */
export const ROUTE = [
  {name: 'See the whole game', why: 'One quick win in each area before any deep theory, so every later topic has somewhere to land.', keys: ['sciml-0', 'genesis-0', 'math-0', 'models-0', 'imagery-0', 'physics-0', 'research-0']},
  {name: 'Core ML by hand', why: 'The models you will use every day, with the math pulled in right when a model needs it.', keys: ['math-4', 'math-6', 'models-2', 'models-5', 'math-1', 'models-1', 'math-5', 'models-6', 'research-1', 'math-8', 'models-11', 'models-12', 'math-9', 'models-13', 'models-15', 'research-2', 'research-3']},
  {name: 'Earth physics, chemistry and sensors', why: 'How water, heat, light and chemicals behave underground and on the surface, and how each satellite sees them.', keys: ['physics-1', 'physics-7', 'imagery-1', 'math-10', 'physics-2', 'physics-4', 'imagery-2', 'physics-5', 'physics-8', 'math-11', 'physics-10', 'imagery-3', 'research-4', 'research-5', 'chem-0', 'chem-3', 'genesis-1', 'bio-2', 'genesis-3', 'genesis-2', 'genesis-4', 'genesis-5']},
  {name: 'Physics-informed AI', why: 'Where it all meets: models that respect the physics. Your PhD territory.', keys: ['models-23', 'sciml-1', 'sciml-2', 'sciml-3', 'sciml-4', 'models-17', 'models-22', 'sciml-5', 'sciml-6', 'sciml-7', 'models-18', 'sciml-8', 'sciml-9', 'research-6', 'genesis-8', 'genesis-7', 'genesis-9', 'genesis-6']}
];
export const DO = {
  math: 'Work one small example by hand, then check it with a few lines of NumPy.',
  physics: 'Sketch it as a diagram, then simulate one tiny case in Python.',
  models: 'Derive it on paper, code it in NumPy, check it against scikit-learn or PyTorch, then try it on marsh imagery.',
  sciml: 'Run, or rebuild, the smallest working example you can find.',
  robots: 'Simulate the smallest version: a pendulum, a cart or a two-link arm.',
  imagery: 'Download one free scene over a marsh and make one map from it.',
  chem: 'Draw where this happens in a marsh, from the surface water down into the mud.',
  bio: 'Draw where this happens in a marsh, and what it changes there.',
  research: 'This one is the task itself. Do it, then jot down what you learned.',
  genesis: 'Write two lines on where this shows up in the Genesis project, then try the smallest version in Python.'
};
/* Revisit gaps: about 2 days, 1 week, 3 weeks, 2 months, 5 months. */
export const GAPS = [2, 7, 21, 60, 150].map(d => d * 864e5);

export const ALL = new Map();
SKY.forEach(c => c.stars.forEach((s, i) => ALL.set(c.id + '-' + i, {c, s, i})));
export const KEYS = [...ALL.keys()];
export const SIDE = ROUTE.length, STAGE = {}, POS = {}, OPENS = {};
KEYS.forEach((k, i) => { STAGE[k] = SIDE; POS[k] = i; OPENS[k] = []; });
ROUTE.forEach((r, si) => r.keys.forEach((k, i) => { STAGE[k] = si; POS[k] = i; }));
Object.entries(PRE).forEach(([k, ps]) => ps.forEach(p => OPENS[p].push(k)));
export const CIDS = SKY.map(c => c.id);
