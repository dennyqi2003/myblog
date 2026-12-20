[^Date]: 2026.12.20
[^Title]: Neural Networks
[^Tag]: Informatics, Machine Learning, Deep Learning
[^Order]: 1

深度学习与经典统计学习的一个很大的差异是对“表征(representation)”的学习。以[逻辑回归](/post/2tzrsc/#logistic-regression)为例：在逻辑回归里，一个被试者有多大概率患病的判断是基于他的体检表的各个指标的。体检表的各项指标就可以看作是对该被试者的身体状况的一种“表征”。逻辑回归里，这个表征是人为设计的，这种设计基于医学经验或一种ad hoc的直觉。换言之，逻辑回归的表征本身引入了关于问题的先验。而在深度学习里，我们希望我们能够“端到端(end-to-end)”地解决这个问题：理想化地，扫描这个病人，在分子层面获得关于他身体的所有信息，除此之外不提供任何额外信息，然后由一个系统能直接判断他是否患病，或预测他患病的概率。

## Multi-Layer Perceptrons

多层感知机模型(multi-layer perceptrons, MLP)可以看作一种自动优化表征的架构。

### MLP Architecture

让我们来看用带有一个隐藏层的MLP做多分类问题的例子，它会在给定的表征的基础上学习一组新表征，然后在新的表征上做线性分类。相比之下，逻辑回归会直接在给定的表征上做线性分类。对于输入的向量$x\in \mathbb{R}^{p}$，它包含$p$个原始的表征。如果我们在隐藏层学习$n_1$个新的表征，那么引入$n_1$个待学习参数$\theta_{1..n_1}^{[1]}\in \mathbb{R}^p$，第$t$个新表征的值就是$\sigma(x^\top\theta_t^{[1]})$。现在，根据这$n_1$个新的表征做softmax回归输出结果，这需要引入$n_2$个待学习参数$\theta^{[2]}_{1..n_2}\in \mathbb{R}^{n_1}$，输出$\text{softmax}_j(\sigma(x^\top \theta_1^{[1]}),\cdots,\sigma(x^\top \theta_{n_1}^{[1]});\theta^{[2]}_{1..n_2})$。

可见，MLP预设新表征和旧表征之间满足线性表示的关系，所以可以用逻辑回归来建立旧表征和新表征之间的关系。那么，可以加多个这样的隐藏层，每一层从上一层的表征里线性地学习新表征：记第$t$层的$n_t$个表征为$a^{[t]}\in \mathbb{R}^{n_t}$（其中$a^{[0]}=x$，$n_0=p$），引入$\theta^{[t]}_{1..n_t}\in \mathbb{R}^{n_{t-1}}$，则$a^{[t]}_j=\sigma((a^{[t-1]})^\top \theta_j^{[t]})$。其实，这个“多层感知机”模型其实是一个“多层逻辑回归”模型，因为在学习表征时我们用的是光滑的sigmoid函数$\sigma((a^{[t-1]})^\top \theta_j^{[t]})$而不是分段常数$\mathbb{1}[(a^{[t-1]})^\top \theta_j^{[t]}>0]$。不过“感知机”和“逻辑回归”从本质上是近似的，因此这个名字一直被沿用下来。

### Activation Functions

在MLP里，$\sigma$作为一个非线性函数是很重要的，它在MLP里被称为“激活函数(activation function)”。没有了非线性函数，层数叠得再多也不过是一个线性模型，表达能力当然大打折扣。除了$\mathbb{1}[x>0]$和$\dfrac{1}{1+e^{-x}}$之外，人们还发现了很多其他激活函数的选择，他们能让MLP发挥相同的甚至更好的效果。常用的有：

- $\text{ReLU}(z)=\max\{0,z\}$；
-  $\text{SiLU}(x)=x\cdot \sigma(x)=\dfrac{x}{1+e^{-x}}$；
- $\text{GLU}(x)= \sigma(W_1x)\cdot (W_2x)$；
- $\text{SwiGLU}(x)=W_2(\text{SiLU}(W_1x)\cdot (W_3x))$；

其中，ReLU是“修正线性单元(Rectified Linear Unit)”的缩写。与sigmoid函数相比，ReLU计算起来会更快，因为它不涉及指数运算和除法运算；同时，相比于sigmoid，ReLU的图像只有在小于等于0时出现一个平台，而sigmoid在两端都出现平台。由于激活函数中的平台很多时候也会出现在代价函数中，而一个代价函数的平台越多，梯度下降的效率也就越低。因此使用ReLU函数通常能让训练变得更快。

用ReLU替换sigmoid以后，网络存储的表征就不再被限定在$[0,1]$内了，他们可以被看作“广义的概率”。不过，我们希望模型在输出时的确是一个$[0,1]$内的实数。因此在最后一层的softmax回归里，依然会使用sigmoid而不是ReLu。

### Back-Propagation

以二分类为例，我们来推导一个$K$层MLP用梯度下降训练的过程，其中前$K-1$层用ReLU作激活函数，输出层用sigmoid。训练集有$N$个样本$(x_i,y_i)$，$x_i\in\mathbb{R}^p$，$y_i\in\{0,1\}$。第$K$层只有一个参数$\theta^{[K]}\in\mathbb{R}^{n_{K-1}}$。记$p_i=\sigma(a^{[K-1]}(x_i)^\top\theta^{[K]})$。和逻辑回归一样，似然函数为$L(\theta)=\prod\limits_{i=1}^{N}p_i^{y_i}(1-p_i)^{1-y_i}$。因此目标函数为$J(\theta)=-\log L(\theta)=-\sum\limits_{i=1}^{N}\big[y_i\log p_i+(1-y_i)\log(1-p_i)\big]$。

根据梯度下降的迭代公式$\theta\leftarrow\theta-\eta\dfrac{\partial J}{\partial\theta}$，我们要计算$\dfrac{\partial J}{\partial\theta}$，其中$\theta=(\theta_{1..n_1}^{[1]},\cdots,\theta_{1..n_{K-1}}^{[K-1]},\theta^{[K]})$。代入$\log p_i=-\log(1+e^{-a^{[K-1]}(x_i)^\top\theta^{[K]}})$和$\log(1-p_i)=-a^{[K-1]}(x_i)^\top\theta^{[K]}-\log(1+e^{-a^{[K-1]}(x_i)^\top\theta^{[K]}})$，化简得$J(\theta)=\sum\limits_{i=1}^{N}\big[(1-y_i)a^{[K-1]}(x_i)^\top\theta^{[K]}+\log(1+e^{-a^{[K-1]}(x_i)^\top\theta^{[K]}})\big]$。可见$J$只通过$a^{[K-1]}(x_i)^\top\theta^{[K]}$依赖于$\theta$。令$z_i^{[K]}=a^{[K-1]}(x_i)^\top\theta^{[K]}$，则$J(\theta)$可以看作复合函数$\sum\limits_{i=1}^{N}\left[(1-y_i)z_i^{[K]}+\log(1+e^{-z_i^{[K]}})\right]$。根据链式法则，$\dfrac{\partial J}{\partial\theta}=\sum\limits_{i=1}^{N}\dfrac{\partial J}{\partial z_i^{[K]}}\dfrac{\partial z_i^{[K]}}{\partial\theta}=\sum\limits_{i=1}^{N}\Big[(1-y_i)-\dfrac{e^{-a^{[K-1]}(x_i)^\top\theta^{[K]}}}{1+e^{-a^{[K-1]}(x_i)^\top\theta^{[K]}}}\Big]\dfrac{\partial(a^{[K-1]}(x_i)^\top\theta^{[K]})}{\partial\theta}$。代入$\dfrac{e^{-a^{[K-1]}(x_i)^\top\theta^{[K]}}}{1+e^{-a^{[K-1]}(x_i)^\top\theta^{[K]}}}=1-p_i$，化简得$\dfrac{\partial J}{\partial\theta}=\sum\limits_{i=1}^{N}(p_i-y_i)\dfrac{\partial(a^{[K-1]}(x_i)^\top\theta^{[K]})}{\partial\theta}$。

下面计算$a^{[K-1]}(x_i)^\top\theta^{[K]}=\sum\limits_{k=1}^{n_{K-1}}a_k^{[K-1]}(x_i)\theta_k^{[K]}$对最后两层参数的偏导。$\dfrac{\partial(a^{[K-1]}(x_i)^\top\theta^{[K]})}{\partial\theta^{[K]}}=a^{[K-1]}(x_i)$。$\dfrac{\partial(a^{[K-1]}(x_i)^\top\theta^{[K]})}{\partial\theta^{[K-1]}}=\dfrac{\partial(\sum\limits_{k=1}^{n_{K-1}}a_k^{[K-1]}(x_i)\theta_k^{[K]})}{\partial\theta^{[K-1]}}=\dfrac{\partial(\sum\limits_{k=1}^{n_{K-1}}\theta_k^{[K]}\max(0,a^{[K-2]}(x_i)^\top\theta_k^{[K-1]}))}{\partial\theta^{[K-1]}}$，其中$\dfrac{\partial(\sum\limits_{k=1}^{n_{K-1}}\theta_k^{[K]}\max(0,a^{[K-2]}(x_i)^\top\theta_k^{[K-1]}))}{\partial\theta_j^{[K-1]}}=\theta_j^{[K]}a^{[K-2]}(x_i)\mathbb{1}[a^{[K-2]}(x_i)^\top\theta_j^{[K-1]}>0]$。

由此可见，我们应该用如下迭代式来对最后两层的参数做梯度下降：
$$
\begin{aligned}
\theta^{[K]}&\leftarrow\theta^{[K]}-\eta\sum_{i=1}^{N}(p_i-y_i)\cdot a^{[K-1]}(x_i)\\
\theta_j^{[K-1]}&\leftarrow\theta_j^{[K-1]}-\eta\sum_{i=1}^{N}(p_i-y_i)\cdot\theta_j^{[K]}a^{[K-2]}(x_i)\mathbb{1}[a^{[K-2]}(x_i)^\top\theta_j^{[K-1]}>0]
\end{aligned}
\notag
$$

把上面的计算推广到更前面的各层，会发现求导的链式法则给出了一个梯度下降更新参数时的合理的计算方案：从最后一层逐层往前计算梯度；在计算最后一层的梯度时，我们可以保存$p_i-y_i$的结果，这一结果将会在倒数第二层的计算中被复用。在计算倒数第二层的梯度时，我们可以保存$(p_i-y_i)\theta_j^{[K]}\mathbb{1}[a^{[K-2]}(x_i)^\top\theta_j^{[K-1]}>0]$的结果，这一结果将会在倒数第三层的计算中被复用。以此类推，一层层往回计算，这就是“反向传播(back-propagation)”。

## Signal Propagation in Deep Neural Networks

回顾上面二分类的例子，假设有一个样本的标签是$1$，而模型预测它属于正类的概率只有$0.01$。那么在做反向传播时，$\dfrac{\partial J}{\partial z_i^{[K]}}=p_i-y_i=-0.99$。现在假设这个MLP有$100$层，我们能不能据此判断，这个样本对第$1$层参数的梯度贡献也很大？

### Vanishing & Exploding Gradients

为了方便书写，把第$t$层的$n_t$个参数向量$\theta_1^{[t]},\cdots,\theta_{n_t}^{[t]}$分别转置，逐行拼成一个矩阵$\Theta^{[t]}\in\mathbb R^{n_t\times n_{t-1}}$。先只看一个样本，省略样本的下标$i$。记$z^{[t]}=\Theta^{[t]}a^{[t-1]}$，则$a^{[t]}=g(z^{[t]})$，其中$g$为逐元素作用的激活函数。

记$\delta^{[t]}=\dfrac{\partial J}{\partial z^{[t]}}$。把上一节对最后两层的求导写成矩阵的形式，推广到更前面的各层，有
$$
\begin{aligned}
\delta^{[K]}&=p-y\\
\delta^{[t]}&=g'(z^{[t]})\cdot\left((\Theta^{[t+1]})^\top\delta^{[t+1]}\right)\\
\dfrac{\partial J}{\partial\Theta^{[t]}}&=\delta^{[t]}(a^{[t-1]})^\top
\end{aligned}
$$
其中$\cdot$表示两个向量逐元素相乘。可见，固定输入$x$，即使模型把这个样本预测得很离谱，只要$\delta^{[1]}$很小，这个样本对第$1$层参数的梯度贡献$\delta^{[1]}x^\top$也可以很小。

先来看输入只有一个维度、每层也只有一个单元的情形。此时$\theta^{[t]}$是一个实数，$\delta^{[t]}=g'(z^{[t]})\theta^{[t+1]}\delta^{[t+1]}$。反复代入，得到
$$
\delta^{[1]}=(p-y)\prod\limits_{t=1}^{K-1}g'(z^{[t]})\theta^{[t+1]}
$$
假设误差信号每往前传一层只缩小$10\%$，那么传过$99$层以后，$|\delta^{[1]}|=0.99\cdot0.9^{99}\approx0.000029$。反过来，如果每次都放大$10\%$，那么$|\delta^{[1]}|=0.99\cdot1.1^{99}\approx12403$。这分别称为“梯度消失(vanishing gradient)”和“梯度爆炸(exploding gradient)”。

例如，如果隐藏层也用sigmoid作激活函数，那么$\sigma'(z)=\sigma(z)(1-\sigma(z))\leq\dfrac{1}{4}$。我们能不能把权重取得大一些来抵消这个$\dfrac{1}{4}$呢？注意到$z$本身就是上一层的表征与权重的内积。权重取得很大时，$z$的绝对值也容易很大，sigmoid就会进入两端的平台区域，此时$\sigma'(z)$又远小于$\dfrac{1}{4}$了。

> 既然如此，为什么上面做二分类时，输出层还可以用sigmoid？回顾交叉熵损失的求导过程，$\dfrac{\partial J}{\partial p}=-\dfrac{y}{p}+\dfrac{1-y}{1-p}$，乘上$\dfrac{\partial p}{\partial z^{[K]}}=p(1-p)$，恰好化简成了$p-y$。所以在刚才的例子里，虽然输出层的sigmoid已经很接近左侧的平台了，传回来的误差信号依然有$-0.99$。

### Weight Initialization

梯度下降总要先给定一个初始值。在逻辑回归里，我们完全可以从$\theta=0$开始做梯度下降。MLP能不能也这么做？

把所有参数都置为$0$，代回上面用ReLU做隐藏层的例子。此时$p=0.5$，对于标签为$1$的样本，$\delta^{[K]}=-0.5$。然而，最后一层参数的梯度是$(p-y)a^{[K-1]}$，其中$a^{[K-1]}=0$。而在计算$\delta^{[K-1]}$时，又要乘上最后一层的权重，这个权重也是$0$。于是，虽然损失大于$0$，做完一次梯度下降，所有参数依然都是$0$。

把所有权重都初始化成同一个非零的数也有问题。假设同一层的两个单元，连到它们的权重完全相同，从它们连到下一层的权重也完全相同。那么这两个单元在前向传播时算出来的表征相同，反向传播时算出来的梯度也相同，做完一次梯度下降以后它们依然相同。这样即使在这一层放了$100$个一模一样的单元，也只能学到一种表征。为此，通常对权重做随机初始化，以打破这种“对称性(symmetry)”。

那么，随机初始化时，权重应该取多大呢？假设上一层有$100$个表征，它们的值恰好都是$1$，这一层的每个权重都独立地从标准正态分布中抽取。那么$z_j^{[t]}$就是$100$个独立的标准正态随机变量之和，它的方差是$100$。如果上一层有$10000$个表征，它的方差就变成了$10000$。可见，我们在选取初始权重的方差时，还要考虑上一层有多少个单元。

一般地，记$\theta_{jk}^{[t]}$为$\theta_j^{[t]}$的第$k$个分量。令这一层的权重独立地服从均值为$0$、方差为$\tau_t^2$的正态分布。给定上一层的表征$a^{[t-1]}$，有
$$
\begin{aligned}
z_j^{[t]}&=\sum\limits_{k=1}^{n_{t-1}}\theta_{jk}^{[t]}a_k^{[t-1]}\\
\mathbb E\left[z_j^{[t]}\mid a^{[t-1]}\right]&=0\\
\mathrm{Var}\left(z_j^{[t]}\mid a^{[t-1]}\right)&=\tau_t^2\sum\limits_{k=1}^{n_{t-1}}\left(a_k^{[t-1]}\right)^2
\end{aligned}
$$
我们把一层表征的平方平均值记为$q_t=\dfrac{1}{n_t}\sum\limits_{j=1}^{n_t}(a_j^{[t]})^2$。那么上面算出来的方差就是$n_{t-1}\tau_t^2q_{t-1}$。

先假设$g(z)=z$，由于$z_j^{[t]}$的条件均值为$0$，它的条件二阶矩就等于条件方差。因此$\mathbb E[q_t\mid a^{[t-1]}]=n_{t-1}\tau_t^2q_{t-1}$。如果希望一层前向传播以后，表征的平方平均值在期望上保持不变，只需令$\tau_t^2=\dfrac{1}{n_{t-1}}$。反向传播时乘的是$(\Theta^{[t]})^\top$，每次求和有$n_t$项，在近似认为传回来的梯度与这一层权重独立的条件下，同样的计算会给出$\tau_t^2=\dfrac{1}{n_t}$。当$n_{t-1}\neq n_t$时，取二者的调和平均，得到[Xavier初始化(Xavier initialization)](https://proceedings.mlr.press/v9/glorot10a.html)：
$$
\tau_t^2=\dfrac{2}{n_{t-1}+n_t}
$$

如果$g$是ReLU呢？给定$a^{[t-1]}$，$z_j^{[t]}$的分布关于$0$对称。ReLU把负的那一半全部置为$0$，所以
$$
\begin{aligned}
\mathbb E\left[(a_j^{[t]})^2\mid a^{[t-1]}\right]
&=\mathbb E\left[(z_j^{[t]})^2\mathbb 1[z_j^{[t]}>0]\mid a^{[t-1]}\right]\\
&=\dfrac{1}{2}\mathbb E\left[(z_j^{[t]})^2\mid a^{[t-1]}\right]\\
&=\dfrac{1}{2} n_{t-1}\tau_t^2q_{t-1}
\end{aligned}
$$
可见，为了补偿ReLU置零的这一半，我们需要把线性情形下由前向传播算出的权重方差加倍。于是得到[He初始化(He initialization)](https://arxiv.org/pdf/1502.01852)：
$$
\theta_{jk}^{[t]}\sim\mathcal N\left(0,\dfrac{2}{n_{t-1}}\right)
$$
例如，对于每层都有$100$个单元的ReLU网络，Xavier初始化和He初始化给出的权重方差分别为$0.01$和$0.02$。看上去只差了$0.01$，但用前者每过一层，$q_t$在期望上就缩小一半，经过$30$层只剩下原来的$2^{-30}\approx10^{-9}$。

### Residual Connections

假设我们已经训练好了一个$20$层的MLP。现在觉得模型的表达能力还不够，想在其中再插入$36$个隐藏层。暂时不考虑泛化的问题，只看训练集上的表现。这个$56$层的MLP有没有可能还不如原来那个$20$层的MLP？

假设我们在一个ReLU隐藏层之后插入这$36$层，每一层的宽度都和原来这一层相同。那么，把原来训练好的参数照抄过来，新增的$36$个权重矩阵全部取单位矩阵$I$。由于ReLU的输出分量都非负，有$\text{ReLU}(Ia)=a$，所以新插入的每一层都做了一个“恒等映射(identity mapping)”。此时两个模型对每个样本给出的预测概率都完全相同。换言之，在$56$层网络的参数空间里，我们甚至已经知道怎么构造一个和$20$层网络一样好的解了。

然而，何恺明等人在[Deep Residual Learning for Image Recognition](https://arxiv.org/pdf/1512.03385)的图1里给出了一个很有意思的实验结果。他们在CIFAR-10上分别训练了一个$20$层和一个$56$层的普通卷积神经网络，结果$56$层网络的测试错误率更高，<u>训练错误率也更高</u>。这称为“退化(degradation)”问题。过拟合可以解释为什么训练集上表现得更好，测试集上反而表现得更差。现在的问题在于，连训练集上一个已知可以达到的结果，梯度下降都没能在给定的训练时间里找到。

回到MLP的例子。假设我们对某一层的表征$a\in\mathbb R^n$已经比较满意了，只希望在原来的基础上做一点修改。比如，希望把$(1,2,3,4)^\top$变成$(1,2.1,3,3.9)^\top$。那么，我们可不可以只让新增的几层去学习输出$(0,0.1,0,-0.1)^\top$，然后把它加到原来的表征上？

一般地，设我们希望这几层实现的映射为$\mathcal H(a)$，让它们学习$\mathcal F(a)=\mathcal H(a)-a$，称为“残差(residual)”。以两个全连接层为例，令
$$
\begin{aligned}
\mathcal F(a)&=\Theta_2g(\Theta_1a)\\
a'&=a+\mathcal F(a)
\end{aligned}
$$
其中$\Theta_1\in\mathbb R^{m\times n}$，$\Theta_2\in\mathbb R^{n\times m}$。把$a$绕过中间两层直接加到输出上的这条连接称为“残差连接(residual connection)”或“跳跃连接(skip connection)”。这一组层连同残差连接称为一个“残差块(residual block)”。把许多个这样的残差块叠起来就得到了“残差网络(residual network, ResNet)”。

注意到，训练集里并没有告诉我们哪一层的表征应该是$(1,2.1,3,3.9)^\top$。做二分类时，我们手里依然只有$(x_i,y_i)$，依然用上面的交叉熵作为目标函数，对所有残差块的参数一起做梯度下降。<u>残差这个名字指的是这一组层给输入的表征加了多少修正。</u>

> 原始ResNet的残差块在相加之后还要过一次ReLU。这里为了方便讨论梯度的传播，采用何恺明等人在[Identity Mappings in Deep Residual Networks](https://arxiv.org/pdf/1603.05027)中讨论的写法，把非线性变换都放在$\mathcal F$里面，相加以后直接交给下一个残差块。

#### Identity Initialization vs. Residual Connections

如果我们希望新增的这两层做一个恒等映射，现在只需要令$\Theta_2=0$，至于$\Theta_1$取什么值都无所谓。这里的$\Theta_2=0$是我们构造恒等映射的一个办法，训练残差网络时也可以随机初始化$\Theta_2$。那么，既然普通MLP可以把权重初始化成单位矩阵，残差网络可以把残差分支的最后一层初始化成零矩阵，这两种做法究竟有什么区别？

先来看只跨过一个线性层的情形。考虑下面两个模型
$$
a'=Aa,\qquad a'=a+Ba
$$
分别令$A_0=I$，$B_0=0$。只要$A=I+B$，两个模型的输出就相同。记$\delta=\dfrac{\partial J}{\partial a'}$，由链式法则，$\dfrac{\partial J}{\partial A}=\delta a^\top$，$\dfrac{\partial J}{\partial B}=\delta a^\top$。因此，如果用相同的样本和学习率做一次梯度下降，有
$$
A_1=A_0-\eta \delta a^\top=I+B_0-\eta \delta a^\top=I+B_1
$$
以此类推，在不加正则化、其余参数和训练条件都相同的情况下，每一步都有$A_k=I+B_k$。这个例子里两种做法确实完全等价。甚至在两个式子的最外面都套上同一个激活函数，结论也不变。

再来看跨过两个全连接层的情形。两个模型分别为
$$
a'=\Theta_2g(\Theta_1a),\qquad a'=a+\Theta_2g(\Theta_1a)
$$
假设$m=n$，$g$取ReLU，$a$的每个分量都大于$0$。第一个模型令$\Theta_1=\Theta_2=I$，第二个模型随机初始化$\Theta_1$，令$\Theta_2=0$，那么两者都满足$a'=a$。但做第一次梯度下降时，$\dfrac{\partial J}{\partial\Theta_2}=\delta g(\Theta_1a)^\top$，前者得到的是$\delta a^\top$，后者得到的则是$\delta$乘以一组随机表征的转置。可见，虽然此时两个模型做出的预测完全相同，做完一次梯度下降以后，结果就可能不同了。

> 前面说把权重初始化为$0$会使网络学不动，为什么这里又可以了呢？因为我们只把$\Theta_2$初始化成了$0$。这样做第一次反向传播时，$\Theta_1$的梯度确实为$0$，但只要$g(\Theta_1a)$和$\delta$都不为零，$\Theta_2$就可以得到更新。

还有一个有意思的例子。令$n=100$，$m=10$，两个模型都有$100\times10+10\times100=2000$个待学习参数。第一个模型要把$100$个表征压缩成$10$个表征，再从这$10$个表征里恢复出$100$个表征。注意到，无论$g$怎么取，输出$a'$始终是$\Theta_2$的$10$个列向量的线性组合。也就是说，所有输出都落在一个至多$10$维的子空间里，怎么初始化也不可能对所有$a\in\mathbb R^{100}$实现恒等映射。

第二个模型只有$a'-a$需要落在这个子空间里。比如，我们只希望根据这$100$个表征重新计算其中的第$2$个和第$4$个，其余$98$个原样保留。只需让$\Theta_2$除了第$2$行和第$4$行以外都为$0$，就可以保证另外$98$个表征原样传下去。这样中间的$10$个单元可以全部用来计算这两个修正量。这也是在残差分支里使用“瓶颈结构(bottleneck)”的一个好处。

> 即使在上面完全等价的线性例子里，如果分别对$A$和$B$做L2正则化，两个问题也会变得不一样。代入$B=A-I$，两个正则化项分别为$\dfrac{\lambda}{2}\|A\|_F^2$和$\dfrac{\lambda}{2}\|A-I\|_F^2$。同样是把待学习参数往$0$的方向拉，前者偏好零映射，后者偏好恒等映射。

#### Back-Propagation Through a Residual Block

回到$a'=a+\mathcal F(a)$。在做前向传播时，$a$通过两条路径影响$a'$。根据多元函数的链式法则，反向传播时也要把这两条路径传回来的梯度加起来。记$D=\dfrac{\partial\mathcal F(a)}{\partial a}$为$\mathcal F$的雅可比矩阵，其中$D_{jk}=\dfrac{\partial\mathcal F_j(a)}{\partial a_k}$。和上面一样，把目标函数对向量的梯度写成列向量，有
$$
\begin{aligned}
\dfrac{\partial J}{\partial a}
&=(I+D)^\top\dfrac{\partial J}{\partial a'}\\
&=\dfrac{\partial J}{\partial a'}+D^\top\dfrac{\partial J}{\partial a'}
\end{aligned}
$$
例如，对于某个样本，假设$\Theta_1a$的每个分量都小于$0$，$g$取ReLU，那么$D=\Theta_2\mathrm{diag}(g'(\Theta_1a))\Theta_1=0$。在普通MLP里，这个样本传到这里的梯度就断掉了。而在残差网络里，$\dfrac{\partial J}{\partial a}=\dfrac{\partial J}{\partial a'}$，前面的层依然可以根据这个样本做参数更新。

注意，这里能收到梯度的是这个残差块<u>前面</u>的层。对于这个样本，残差分支自己的$\Theta_1$和$\Theta_2$的梯度依然都是$0$。另外，如果$D=-I$，两条路径传回来的梯度恰好抵消，$\dfrac{\partial J}{\partial a}$也会是$0$。所以残差连接提供了一条可以直接传递梯度的路径，但不能保证梯度一定不会消失。

### Normalization

残差连接和归一化有什么关系？我们先来看一个加法带来的问题。假设连续堆叠$L$个残差块，暂时用$a^{[t]}$表示第$t$个残差块的输出，那么
$$
\begin{aligned}
a^{[1]}&=a^{[0]}+\mathcal F^{[1]}(a^{[0]})\\
a^{[2]}&=a^{[0]}+\mathcal F^{[1]}(a^{[0]})+\mathcal F^{[2]}(a^{[1]})\\
&\ \vdots\\
a^{[L]}&=a^{[0]}+\sum\limits_{t=1}^L\mathcal F^{[t]}(a^{[t-1]})
\end{aligned}
$$
前面花了很大的力气做初始化，希望一组表征经过几层非线性变换以后，依然和原来的表征有差不多的尺度。现在我们把这两组尺度差不多的表征加了起来，会发生什么？

取其中一个分量，记$X=a_j^{[t-1]}$，$Y=\mathcal F_j^{[t]}(a^{[t-1]})$。根据$\mathrm{Var}(X+Y)=\mathrm{Var}(X)+\mathrm{Var}(Y)+2\mathrm{Cov}(X,Y)$，假设初始化时$X$与$Y$不相关，且两者方差相同，那么相加以后方差就翻了一倍。如果每个残差块都满足这个条件，经过$L$个块以后，方差就变成了原来的$2^L$倍。

一个办法是每次都先对$a^{[t-1]}$做一次标准化，再把它交给$\mathcal F^{[t]}$去计算修正量。假设这样一来，每次算出来的修正量的方差都在$1$左右，且与原来的表征近似不相关，那么经过一个残差块，方差就只会增加$1$左右。假设初始方差为$1$，经过$10$个残差块，前一种情形下方差为$1024$，后一种情形下约为$11$。

其实，即使没有残差连接，也有理由给隐藏层做标准化。做逻辑回归时，如果体检表里既有以毫米汞柱为单位的血压，又有以升为单位的肺活量，我们可以在训练之前把每一列减去它的均值，再除以它的标准差。回顾MLP，<u>第$t$层学习到的表征，恰好就是第$t+1$层的输入数据。</u>那么为什么不对这张新的“体检表”也做一次标准化呢？这里有一个麻烦，原来的体检表只需要做一次标准化，而MLP每做一次梯度下降，前面各层的参数都会发生变化，这张新的体检表也就跟着变了。初始化时我们可以选择权重的分布，那么训练过程中，能不能干脆根据每次算出来的表征做标准化呢？

#### Batch Normalization

假设这次做梯度下降时，从训练集中取出了$4$个样本，称为一个batch。某个隐藏层有$3$个单元，把这$4$个样本在激活之前的$z_i^{[t]}$分别转置，逐行拼成一个矩阵。为了方便书写，省略层数的上标$[t]$，假设
$$
Z=\begin{bmatrix}
1&2&3\\
2&4&6\\
3&3&6\\
6&7&2
\end{bmatrix}
$$
其中，$z_{ij}$表示第$i$个样本在第$j$个单元上的值。按照刚才对体检表做标准化的办法，第$1$个单元在这批样本上的取值为$(1,2,3,6)^\top$，均值为$3$，方差为$\dfrac{4+1+0+9}{4}=3.5$。因此，左上角的$1$经过标准化以后变成了$\dfrac{1-3}{\sqrt{3.5}}\approx-1.07$。

一般地，对于一个大小为$m$的batch，分别对每一列做标准化，再给第$j$个单元引入两个待学习参数$\gamma_j,\beta_j$，对标准化以后的值做一次线性变换：
$$
\begin{aligned}
\mu_j&=\dfrac{1}{m}\sum\limits_{i=1}^m z_{ij},\qquad
\sigma_j^2=\dfrac{1}{m}\sum\limits_{i=1}^m(z_{ij}-\mu_j)^2\\
\hat z_{ij}&=\dfrac{z_{ij}-\mu_j}{\sqrt{\sigma_j^2+\varepsilon}}\\
\tilde z_{ij}&=\gamma_j\hat z_{ij}+\beta_j
\end{aligned}
$$
其中$\varepsilon$是为了防止分母为$0$而加上的一个小常数。用$\tilde z_{ij}$代替原来的$z_{ij}$，也即令$a_j^{[t]}(x_i)=g(\tilde z_{ij})$。这种做法称为“[批归一化(batch normalization, BatchNorm)](https://arxiv.org/pdf/1502.03167)”。

既然已经做了标准化，为什么又要乘一个$\gamma_j$，再加一个$\beta_j$？以ReLU为例，如果直接把$\hat z_{ij}$送进ReLU，就相当于把这一列里所有低于平均值的样本都置为$0$。如果我们希望把这个分界点移到平均值以下一个标准差的位置呢？只需要令$\gamma_j=1$，$\beta_j=1$，那么$\text{ReLU}(\hat z_{ij}+1)$就在$\hat z_{ij}\leq-1$时取$0$。可见，我们把做标准化这件事固定了下来，但依然让模型自己学习把标准化以后的表征平移多少、缩放多少。

BatchNorm还有一个很有意思的性质。假设我们换了一批样本，第一个样本没换，但是第一列变成了$(1,1,1,5)^\top$，那么左上角的$1$经过标准化以后就变成了$\dfrac{1-2}{\sqrt3}\approx-0.58$。也就是说，同一个被试者的预测结果竟然还可能取决于跟他一起做体检的其他人。尤其是test-time时，如果只有一个被试者，按上面的公式，每一列减去自己的均值以后就全变成了$0$。为此，实践中通常在训练时对每一列的均值和方差做滑动平均，预测时直接用训练期间估计好的统计量。

#### Layer Normalization & RMSNorm

回到上面的矩阵$Z$。我们也可以换一个方向，每次取出一行，也即同一个样本在这一层的所有表征，计算它们的均值和方差。例如，第一个样本对应的是$(1,2,3)$，均值为$2$，方差为$\dfrac{2}{3}$。于是同样是左上角的$1$，现在经过标准化以后变成了$\dfrac{1-2}{\sqrt{2/3}}\approx-1.22$。这个结果显然和其他$3$个被试者无关。

一般地，假设这一层有$n$个单元，取一个样本，记$z\in\mathbb R^n$，则
$$
\begin{aligned}
\mu&=\dfrac{1}{n}\sum\limits_{j=1}^n z_j,\qquad
\sigma^2=\dfrac{1}{n}\sum\limits_{j=1}^n(z_j-\mu)^2\\
\text{LayerNorm}(z)_j&=\gamma_j\dfrac{z_j-\mu}{\sqrt{\sigma^2+\varepsilon}}+\beta_j
\end{aligned}
$$
这称为“[层归一化(layer normalization, LayerNorm)](https://arxiv.org/pdf/1607.06450)”。注意到，虽然计算均值和方差的方向变了，但$\gamma_j,\beta_j$依然是第$j$个单元的待学习参数，所有样本共用一套。LayerNorm在训练和预测时的计算也完全相同。

如果我们只关心这组表征的数值尺度，那么还可以直接用每个分量除以这组数的均方根(root mean square, RMS)，省去减均值的步骤。这称为“[均方根归一化(RMSNorm)](https://arxiv.org/pdf/1910.07467)”：
$$
\text{RMSNorm}(z)_j=\gamma_j\dfrac{z_j}{\sqrt{\dfrac{1}{n}\sum\limits_{k=1}^n z_k^2+\varepsilon}}
$$
根号里第一项恰好就是我们在讨论初始化时用的平方平均值。忽略$\varepsilon$，如果把$z$的所有分量都乘上一个正数$\alpha$，分母也会乘上$\alpha$，因此$\text{RMSNorm}(\alpha z)=\text{RMSNorm}(z)$。LayerNorm也有这个性质。不过，如果把所有分量都加上同一个数，LayerNorm的结果依然不变，RMSNorm的结果一般就变了。

#### Pre-Norm & Post-Norm

最后回到残差网络。把归一化和残差连接放在一起时，先做哪一步其实是有区别的。以LayerNorm为例，考虑[下面两种写法](https://arxiv.org/pdf/2002.04745)：
$$
\begin{aligned}
\text{Post-Norm:}\quad a'&=\text{LayerNorm}(a+\mathcal F(a))\\
\text{Pre-Norm:}\quad a'&=a+\mathcal F(\text{LayerNorm}(a))
\end{aligned}
$$
还是用我们刚才的办法，假设这次残差分支算出来的修正量恰好是$0$。对于第一种写法，$a'=\text{LayerNorm}(a)$。对于第二种写法，$a'=a$。可见，第二种写法在给残差分支的输入做标准化的同时，保留了原来那条直接传递$a$的路径。以后在Transformer里，我们会反复见到这个结构。

到这里，回顾最开始那个预测概率只有$0.01$的样本。我们先讨论了如何给参数选取初始值，接着修改了层与层之间传递表征和梯度的方式，又在训练过程中给中间层的表征做了标准化。现在假设我们已经通过反向传播拿到了各个参数的梯度，接下来还有一个问题，<u>知道了每个参数的偏导数以后，应该把这个参数往相应的方向调整多少？</u>

## Optimizers

回顾[随机梯度下降](/post/ru7yo9/#随机梯度下降)，它在每一步只用庞大数据集的一小部分来估计梯度下降的方向，然后把所有参数都往这个方向调：对于一个随机的初始权重$\theta_0$，第$t$步从训练集$D$中随机选取一个子集$B_t$，称为一个batch(批)。确定学习率$\alpha$，用$\theta_{t+1}\leftarrow \theta_t-\alpha \nabla \ell(\theta_t;B_t)$做更新。其中，每一步使用的batch大小和学习率一样属于超参数。

在SGD这样的优化器算法里，模型的所有参数共用同一个学习率。也即，所有参数都会按照自己所在方向上给定的梯度分量（一个标量）前进一个固定的步长（这个步长是由当前的学习率确定的）。然而，在深度学习里，模型的结构通常很复杂，不同方向的梯度（陡峭程度）会差好几个数量级。一个好的优化器必须学会在陡峭的地方必须用小的步长，防止发散；而在平缓的地方使用足够长的步长，防止不收敛。共用学习率的更新方式无法满足这一要求。

### Adam

为了解决这个问题，一个方案是给每个参数各自分配步长，让梯度大的参数步长小，梯度小的参数步长大。

设参数$\theta^{(i)}$方向上梯度的分量为$g$（一个标量）。最直接的想法是，独立考察每个参数，直接对步长做归一化：$\theta^{(i)} \leftarrow \theta^{(i)} - \alpha \cdot \dfrac{g}{|g|}$。然而对于SGD这样的随机方法而言，这样做很容易受到噪声的干扰：每一次更新时，梯度都是在某个随机的batch上算出来的，这样的更新方式产生的效果接近随机游走。

自适应矩估计(Adaptive Moment Estimation, Adam)算法把每一轮拿到的梯度看作一个随机变量，引入概率的工具来实现更好的估计。为了估计$g$的一阶矩$\mathbb{E}[g]$和二阶矩$\mathbb{E}[g^2]$，引入两个超参数$\beta_1,\beta_2$，根据每一轮给定的梯度分量$g_t$做以下迭代：
$$
\begin{aligned}
m &\leftarrow \beta_1 m + (1 - \beta_1) g_t\\
v &\leftarrow \beta_2 v + (1 - \beta_2) g_t^2
\end{aligned}
$$

这一迭代实现的是对所有历史梯度的一种加权平均。以$m$的估计为例，我们有$m_0=(1-\beta_1)g_0$，$m_1=(1-\beta_1)(\beta_1 g_0+g_1)$，$m_2=(1-\beta_1)(\beta_1^2g_0+\beta_1g_1+g_2)$，...，归纳可得
$$
m_t=(1-\beta_1)\sum\limits_{s=0}^{t}\beta_1^{t-s}g_s
$$
同理可得
$$
v_t=(1-\beta_2)\sum\limits_{s=0}^{t}\beta_2^{t-s}g_s^2
$$
通过给历史梯度做指数递减的加权，噪声得到抹平，这种加权平均称为“指数滑动平均(exponential moving average, EMA)”。

有了对$g$的一阶矩的估计$m_t$和二阶矩的估计$v_t$以后，Adam算法在学习率$\alpha$下走的步长是$\alpha\cdot \dfrac{m_t}{\sqrt{v_t}}$。把二阶矩用方差来表示会更容易理解这一表达式：根据方差的定义$\text{Var}(g)=\mathbb{E}[g^2]-\mathbb{E}[g]^2$，所以Adam算法的步长实际相当于$\alpha\cdot \dfrac{\mathbb{E}[g]}{\sqrt{\mathbb{E}[g]^2+\text{Var}(g)}}$。这保证了步长不会超过$\alpha$。$\text{Var}(g)$越大，步长越小。而方差相当于对梯度噪声的估计。Adam算法会在噪声越大时让步长越小，也即“走得越谨慎”。

实践中，为了防止分母下溢到$0$，还会加一个小常数$\varepsilon$。综上，Adam算法的迭代式为
$$
\theta^{(i)}\leftarrow \theta^{(i)}-\alpha\cdot\dfrac{m_t}{\sqrt{v_t}+\varepsilon}
$$
通常取$\beta_1=0.9$，$\beta_2=0.999$。

实践中的另一个修正针对的是EMA在启动时对$m$和$v$的估计偏小的问题。以$m$为例：假设$g_i$是恒定的值$g_0$，那么根据等比数列求和$m_t=(1-\beta_1)\sum\limits_{s=0}^{t}\beta_1^{t-s}g_0=g_0(1-\beta_1^t)$。可见相比于真实的一阶矩，我们的估计会让它缩小一个$1-\beta_1^t$的因子，这个效应只有在$t\to +\infty$时才会彻底消除。为此我们始终把$\dfrac{1}{1-\beta_1^t}$这个因子乘在对$m_t$的估计上。$v$也是同理。因此实践中Adam算法的迭代如下
$$
\theta^{(i)}\leftarrow \theta^{(i)}-\alpha\cdot\dfrac{\sqrt{1-\beta_2^t}}{1-\beta_1^t}\cdot\dfrac{m_t}{\sqrt{v_t}+\varepsilon}
$$

### AdamW

在SGD里，如果对损失函数做了L2正则化，也即在loss上加一项参数的平方和$\ell_{\text{reg}} = \ell + \dfrac{\lambda}{2}\|\theta\|^2$来惩罚过大的参数，那么梯度就会多出一项$\lambda\theta$：$\nabla \ell_{\text{reg}} = \nabla \ell + \lambda\theta$。代入 SGD的迭代式，得到$\theta_t \leftarrow \theta_t - \alpha(\nabla\ell(\theta_t;B_t) + \lambda\theta_t)$。这等价于每一步迭代先把参数缩小一个固定的比例，然后再做原本的梯度下降：

$$
\theta_t \leftarrow \underbrace{(1 - \alpha_t\lambda)\theta_t}_{\text{weight decay}} - \alpha \nabla\ell(\theta_t;B_t)
$$

然而在Adam算法里，我们用一阶矩和二阶矩的估计代替了原本的梯度，它使得情况更复杂了一些：新的梯度$\tilde g_t = g_t + \lambda\theta^{(i)}_t$；对于$m$，指数滑动平均分解出两项$\tilde m_t = m_t + \lambda(1-\beta_1)\sum\limits_{s=0}^{t} \beta_1^{t-s}\theta^{(i)}_s$。等比数列求和近似为1，$\theta_s^{(i)}$可以认为近似恒定，那么$\tilde m_t\approx m_t+\lambda \theta^{(i)}_t$；同样可以分析$\tilde v_t$，因为二阶项的原因，结果是$\tilde v_t\approx v_t$。所以，如果原本的Adam算法的迭代式为$\theta^{(i)}\leftarrow \theta^{(i)}-\alpha\cdot\dfrac{m_t}{\sqrt{v_t}}$，新的梯度下迭代式就是$\theta^{(i)}\leftarrow \theta^{(i)}-\alpha\cdot\dfrac{m_t+\lambda \theta_t^{(i)}}{\sqrt{v_t}}$，增加的项是$\alpha\cdot \dfrac{\lambda \theta_t^{(i)}}{\sqrt{v_t}}$。由此可见，权重衰减不再是一个固定的比例，而是和参数对应的梯度大小成反比。某个权重梯度越小，衰减得反而越快。这反而给训练带来了麻烦。

带有weight decay的Adam算法简称“AdamW”，它对这个问题的解决办法是：不把$\lambda\theta$加到梯度里，而是直接对权重做固定比例的衰减。这称为“decoupled weight decay”：
$$
\theta^{(i)}\leftarrow \theta^{(i)}-\alpha_t\lambda \theta^{(i)}-\alpha_t\cdot\dfrac{\sqrt{1-\beta_2^t}}{1-\beta_1^t}\cdot\dfrac{m_t}{\sqrt{v_t}+\varepsilon}
$$
实践中，一般取$\lambda=0.1$。

### Learning Rate Scheduling

一般而言，各种优化器里拿到的梯度都是有噪声的。此时，如果学习率是固定的，那么在我们快要到达最优解附近时就会被噪声推来推去，无法收敛。换言之，在训练后期，优化器拿到的真正的梯度信号很弱，噪声信号占主导。而训练前期，梯度信号占主导。我们希望看到的是，训练前期依靠准确的梯度信号大步前进，在即将收敛时减小步长准确收敛。

因此，实践中一般不会使用固定的学习率，而是会让学习率随着训练过程发生变化。这称为“学习率调度(learning rate scheduling)”。例如，最简单的调度方案是让学习率做随着步数的加深而做某种递减。比如$\theta_{t+1}\leftarrow \theta_t-\dfrac{\alpha_0}{\sqrt{t+1}} \nabla \ell(\theta_t;B_t)$。

下面介绍一种常用的调度方案。它分为三个阶段：

第一阶段称为“预热(warm-up)”。预热阶段，学习率从0开始线性增加到一个定值$\alpha_{\text{max}}$，也即$\alpha_t=\dfrac{t}{T_{w}}\alpha_{\max}$（$t<T_w$）。需要预热阶段是因为随机初始化参数的模型在刚开始时梯度很乱而且通常又很大，步长太大很容易刚开始就把模型推到一个很差的区域，运气不好甚至会直接发散。另一方面，如果使用Adam优化器，它对梯度的估计（尤其是二阶矩）刚开始也不准，因为样本太少，预热也可以降低风险。

第二阶段称为“余弦退火(cosine annealing)”。余弦退火阶段，学习率从$\alpha_{\max}$以三角函数曲线的方式平滑降到$\alpha_{\min}$。写成公式也就是$\alpha_t = \alpha_{\min} + \dfrac{1}{2}\left(1 + \cos\left(\dfrac{t-T_w}{T_c-T_w}\pi\right)\right)(\alpha_{\max} - \alpha_{\min})$（$T_w \le t \le T_c$）。“余弦”保证这一阶段开头和结尾的斜率都是0，让模型有时间在$\alpha_{\max}$和$\alpha_{\min}$都停留足够久，顺利完成过渡。

第三阶段学习率保持在$\alpha_{\min}$，$\alpha_t=\alpha_{\min}$（$t>T_c$）。

<img src="../../../image/image-20261206014017551.png" alt="image-20261206014017551" style="zoom:33%;" />

### Gradient Clipping

有的时候，我们会遇到梯度太大的情况。为了避免这种情况带来的不稳定性，我们通常会限制梯度的$\ell_2$-norm不超过一个固定的上界。这就是“梯度裁剪(gradient clipping)”。做法很简单：如果梯度$g$的$\ell_2$-norm没有超过$M$，什么都不做；如果超过了，令$g\leftarrow \dfrac{M}{\|g\|_2+\varepsilon}\cdot g$。这里的$\varepsilon$依然是工程上的处理，防止除以0。

## Generalization

## Reference

[1] Stanford CS229 Notes - Deep Learning
[2] Stanford CS336 Language Modeling from Scratch - *Assignment 1: Language Modeling & Transformer Implementation*









